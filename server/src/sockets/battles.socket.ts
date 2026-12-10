import type { Server, Socket } from 'socket.io';
import type { IncomingMessage } from 'node:http';
import { verifyAccessToken } from '../utils/jwt.js';
import {
  buildPublicState,
  submitAnswer,
  useLifeline,
  leaveRoom,
  resolveTimeout,
} from '../services/battles.service.js';

type SocketData = { userId?: string };

/**
 * Timer de sala viva (fonte de verdade do servidor).
 * Emite `battle:tick` a cada segundo e dispara `battle:finished`
 * quando o tempo da pergunta expira.
 */
const roomTimers = new Map<string, NodeJS.Timeout>();

function stopTimer(code: string): void {
  const t = roomTimers.get(code);
  if (t) {
    clearInterval(t);
    roomTimers.delete(code);
  }
}

function startTimer(io: Server, code: string): void {
  stopTimer(code);
  const tick = async (): Promise<void> => {
    try {
      const state = await buildPublicState(code);

      if (state.status === 'finished') {
        stopTimer(code);
        return;
      }

      if (state.answerDeadline) {
        const remaining = Math.max(
          0,
          Math.ceil((new Date(state.answerDeadline).getTime() - Date.now()) / 1000),
        );
        io.to(code).emit('battle:tick', { remaining });

        if (remaining <= 0) {
          stopTimer(code);
          const finalState = await resolveTimeout(code);
          io.to(code).emit('battle:finished', finalState.result ?? {});
          io.to(code).emit('room:state', finalState);
        }
      }
    } catch {
      // sala apagada / erro transitório → para o timer
      stopTimer(code);
    }
  };

  roomTimers.set(code, setInterval(tick, 1000));
  void tick();
}

/**
 * Registra o namespace `/ws` de batalhas.
 * Handshake: `auth: { token }` (access JWT) na query.
 */
type AuthedRequest = IncomingMessage & {
  handshake: { auth?: Record<string, unknown>; query?: Record<string, unknown> };
  userId?: string;
};

export function registerBattlesNamespace(io: Server): void {
  io.engine.use(async (req: AuthedRequest, _res: unknown, next: (err?: Error) => void) => {
    try {
      const token =
        (req.handshake.auth?.token as string | undefined) ??
        req.handshake.query?.token;
      if (typeof token !== 'string' || token.length === 0) {
        next(new Error('handshake sem token de acesso'));
        return;
      }
      const payload = verifyAccessToken(token);
      req.userId = payload.sub;
      next();
    } catch {
      next(new Error('token de acesso inválido'));
    }
  });

  io.on('connection', (socket: Socket & { data: SocketData }) => {
    socket.data.userId = (socket.request as { userId?: string }).userId;
    const userId = socket.data.userId;
    if (!userId) {
      socket.disconnect(true);
      return;
    }

    socket.on('battle:join', async (code: string, ack?: (s: unknown) => void) => {
      if (typeof code !== 'string') return;
      try {
        const state = await buildPublicState(code.toUpperCase());
        socket.join(state.code);

        // resync: timer só é retomado se a sala está ao vivo com prazo em curso
        if (state.status === 'live' && state.answerDeadline) {
          startTimer(io, state.code);
        } else {
          stopTimer(state.code);
        }

        socket.emit('room:state', state);
        ack?.(state);
      } catch (err) {
        socket.emit('battle:error', { message: (err as Error).message });
      }
    });

    socket.on('battle:answer', async (payload: { code: string; optionIndex: number }) => {
      if (!payload || typeof payload.code !== 'string') return;
      try {
        const state = await submitAnswer(payload.code.toUpperCase(), userId, payload.optionIndex);

        // re-sincroniza o timer para a nova pergunta (ou para quando ao vivo)
        if (state.status === 'live' && state.answerDeadline) {
          startTimer(io, state.code);
        } else {
          stopTimer(state.code);
        }

        io.to(state.code).emit('battle:answered', {
          code: state.code,
          currentTurn: state.currentTurn,
          ladderIndex: state.ladderIndex,
        });
        io.to(state.code).emit('room:state', state);

        if (state.status === 'finished' && state.result) {
          io.to(state.code).emit('battle:finished', state.result);
        }
      } catch (err) {
        socket.emit('battle:error', { message: (err as Error).message });
      }
    });

    socket.on('battle:lifeline', async (payload: { code: string; type: 'fifty' | 'skip' }) => {
      if (!payload || typeof payload.code !== 'string') return;
      try {
        const state = await useLifeline(payload.code.toUpperCase(), userId, payload.type);
        io.to(state.code).emit('room:state', state);
        if (state.status === 'live' && state.answerDeadline) {
          startTimer(io, state.code);
        }
      } catch (err) {
        socket.emit('battle:error', { message: (err as Error).message });
      }
    });

    socket.on('battle:leave', async (payload: { code: string }) => {
      if (!payload || typeof payload.code !== 'string') return;
      try {
        const state = await leaveRoom(payload.code.toUpperCase(), userId);
        stopTimer(state.code);
        socket.leave(state.code);
        io.to(state.code).emit('room:state', state);
        if (state.status === 'finished' && state.result) {
          io.to(state.code).emit('battle:finished', state.result);
        }
      } catch {
        // sala já não existe → sai silenciosamente
        socket.leave(String(payload?.code ?? '').toUpperCase());
      }
    });

    socket.on('disconnect', () => {
      // timers vivem no servidor; desconectar não encerra a partida
      // (o outro jogador pode continuar; partida ao vivo fica pendente)
    });
  });
}
