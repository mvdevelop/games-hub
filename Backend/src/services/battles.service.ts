import { Types } from 'mongoose';
import { BattleRoom } from '../models/BattleRoom.js';
import { QuizQuestion } from '../models/QuizQuestion.js';
import { User } from '../models/User.js';
import {
  LADDER,
  QUESTION_TIME_SECONDS,
  nextLadderIndex,
  pointsForLoss,
  pointsForWin,
} from '../utils/battleScoring.js';
import { generateRoomCode } from '../utils/slug.js';
import { badRequest, conflict, notFound } from '../utils/apiError.js';
import { recordBattleResult } from './users.service.js';
import type { BattleRoomDocument } from '../models/BattleRoom.js';
import type { QuizQuestionDocument } from '../models/QuizQuestion.js';

export type PlayerSlot = 'host' | 'challenger';

/**
 * Estado público da sala — NUNCA contém `correctIndex`.
 */
export interface RoomPublicState {
  code: string;
  status: string;
  ladderIndex: number;
  ladder: number[];
  currentTurn: PlayerSlot;
  host: { id: string; username: string } | null;
  challenger: { id: string; username: string } | null;
  question: {
    id: string;
    text: string;
    options: string[];
    hidden: number[]; // índices ocultados pelo 50:50
  } | null;
  fiftyFiftyUsed: { host: boolean; challenger: boolean };
  answerDeadline: string | null;
  questionTimeSeconds: number;
  result:
    | {
        winnerId: string | null;
        loserId: string | null;
        pointsAwarded: number;
        consolationPoints: number;
        reason: string;
      }
    | null;
}

function slotOf(room: BattleRoomDocument, userId: string): PlayerSlot | null {
  if (room.host.toString() === userId) return 'host';
  if (room.challenger?.toString() === userId) return 'challenger';
  return null;
}

async function loadCurrentQuestion(
  room: Pick<BattleRoomDocument, 'currentQuestion'>,
) {
  if (!room.currentQuestion) return null;
  return (await QuizQuestion.findById(room.currentQuestion).select(
    '+correctIndex',
  )) as unknown as {
    _id: Types.ObjectId;
    question: string;
    options: string[];
    correctIndex: number;
  } | null;
}

type PopulatedPlayer = { _id: Types.ObjectId; username: string };
type PopulatedRoom = Omit<BattleRoomDocument, 'host' | 'challenger'> & {
  host: PopulatedPlayer | null;
  challenger: PopulatedPlayer | null;
};

export async function buildPublicState(code: string): Promise<RoomPublicState> {
  const room = (await BattleRoom.findOne({ code }).populate(
    ['host', 'challenger'],
    'username',
  )) as unknown as PopulatedRoom | null;
  if (!room) throw notFound('Sala de batalha não encontrada.');

  const question = await loadCurrentQuestion(room);

  const result =
    room.status === 'finished'
      ? {
          winnerId: room.winner?.toString() ?? null,
          loserId: room.loser?.toString() ?? null,
          pointsAwarded: room.pointsAwarded,
          consolationPoints: room.consolationPoints,
          reason: room.finishReason ?? 'wrong',
        }
      : null;

  return {
    code: room.code,
    status: room.status,
    ladderIndex: room.ladderIndex,
    ladder: [...LADDER],
    currentTurn: room.currentTurn,
    host: room.host
      ? { id: room.host._id.toString(), username: room.host.username }
      : null,
    challenger: room.challenger
      ? {
          id: room.challenger._id.toString(),
          username: room.challenger.username,
        }
      : null,
    question: question
      ? {
          id: question._id.toString(),
          text: question.question,
          options: question.options,
          hidden: room.fiftyFiftyHidden,
        }
      : null,
    fiftyFiftyUsed: {
      host: room.fiftyFiftyUsed.host,
      challenger: room.fiftyFiftyUsed.challenger,
    },
    answerDeadline: room.answerDeadline ? room.answerDeadline.toISOString() : null,
    questionTimeSeconds: QUESTION_TIME_SECONDS,
    result,
  };
}

async function pickBattleQuestion(excludeId: string | null): Promise<QuizQuestionDocument> {
  const query: Record<string, unknown> = { battleEligible: true };
  if (excludeId) query._id = { $ne: new Types.ObjectId(excludeId) };

  // sorteia entre as menos usadas
  const pool = await QuizQuestion.find(query)
    .sort({ usedCount: 1 })
    .limit(20);

  if (pool.length === 0) {
    throw badRequest('Banco de perguntas de batalha está vazio. Rode o seed.');
  }
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return pick;
}

async function armQuestion(room: BattleRoomDocument): Promise<void> {
  const question = await pickBattleQuestion(
    room.currentQuestion ? room.currentQuestion.toString() : null,
  );
  room.currentQuestion = question._id;
  room.fiftyFiftyHidden = [];
  room.answerDeadline = new Date(
    Date.now() + QUESTION_TIME_SECONDS * 1000,
  );
  // snapshot de opções para resync
  room.questionOptions = question.options;
}

/**
 * Cria uma sala em espera. O host já recebe a 1ª pergunta.
 */
export async function createRoom(hostId: string): Promise<string> {
  const user = await User.findById(hostId);
  if (!user) throw notFound('Usuário não encontrado.');

  const code = generateRoomCode();
  const room = await BattleRoom.create({
    code,
    host: user._id,
    status: 'waiting',
    currentTurn: 'host',
    ladderIndex: 0,
  });

  await armQuestion(room);
  await room.save();

  return room.code;
}

/**
 * Entra numa sala em espera. Mesma pessoa → 409; sala ao vivo → 409.
 */
export async function joinRoom(code: string, userId: string): Promise<string> {
  const room = await BattleRoom.findOne({ code });
  if (!room) throw notFound('Sala não encontrada.');

  if (room.host.toString() === userId) {
    throw conflict('Você já é o host desta sala.');
  }
  if (room.challenger?.toString() === userId) {
    throw conflict('Você já participa desta sala.');
  }
  if (room.status === 'live') {
    throw conflict('Sala já está em jogo.');
  }
  if (room.status === 'finished') {
    throw conflict('Esta partida já terminou.');
  }

  room.challenger = new Types.ObjectId(userId);
  room.status = 'live';
  room.startedAt = new Date();
  await room.save();

  return room.code;
}

/**
 * Resposta à pergunta atual. Validade de turno/janela é do servidor.
 * Retorna o novo estado público.
 */
export async function submitAnswer(
  code: string,
  userId: string,
  optionIndex: number,
): Promise<RoomPublicState> {
  const room = await BattleRoom.findOne({ code });
  if (!room) throw notFound('Sala não encontrada.');
  if (room.status !== 'live') {
    // resposta atrasada/duplicada → ignora e devolve estado atual
    return buildPublicState(code);
  }

  const slot = slotOf(room, userId);
  if (!slot || slot !== room.currentTurn) {
    throw badRequest('Não é a sua vez de responder.');
  }

  // timeout já passou? → tratado como errada (eliminada)
  if (
    room.answerDeadline &&
    Date.now() > room.answerDeadline.getTime()
  ) {
    await resolveFinish(room, slot, 'timeout');
    return buildPublicState(code);
  }

  const question = await loadCurrentQuestion(room);
  if (!question) {
    await resolveFinish(room, slot, 'timeout');
    return buildPublicState(code);
  }

  // opção oculta pelo 50:50 não pode ser respondida
  if (room.fiftyFiftyHidden.includes(optionIndex)) {
    throw badRequest('Opção eliminada pelo 50:50.');
  }

  const isCorrect = optionIndex === question.correctIndex;

  if (!isCorrect) {
    await resolveFinish(room, slot, 'wrong');
    return buildPublicState(code);
  }

  const next = nextLadderIndex(room.ladderIndex);
  if (next === undefined) {
    // topo da escada — quem acertou (slot) vence; o outro é o perdedor
    const loserSlot: PlayerSlot = slot === 'host' ? 'challenger' : 'host';
    await resolveFinish(room, loserSlot, 'correct-top');
    return buildPublicState(code);
  }

  // acertou → avança a escada e alterna o turno
  room.ladderIndex = next;
  room.currentTurn = slot === 'host' ? 'challenger' : 'host';
  await markQuestionUsed(room.currentQuestion);
  await armQuestion(room);
  await room.save();

  return buildPublicState(code);
}

/**
 * Vidas: 'fifty' esconde 2 erradas; 'skip' avança 1 degrau sem resposta.
 */
export async function useLifeline(
  code: string,
  userId: string,
  type: 'fifty' | 'skip',
): Promise<RoomPublicState> {
  const room = await BattleRoom.findOne({ code });
  if (!room) throw notFound('Sala não encontrada.');
  if (room.status !== 'live') throw badRequest('Sala não está ao vivo.');

  const slot = slotOf(room, userId);
  if (!slot || slot !== room.currentTurn) {
    throw badRequest('Vidas só podem ser usadas no seu turno.');
  }

  if (room.fiftyFiftyUsed[slot]) {
    throw badRequest('50:50 já foi usado nesta partida.');
  }

  if (type === 'fifty') {
    const question = await loadCurrentQuestion(room);
    if (!question) throw badRequest('Sem pergunta atual.');

    const wrongIndices = [0, 1, 2, 3].filter(
      (i) => i !== question.correctIndex,
    );
    // escolhe 2 das 3 erradas
    wrongIndices.sort(() => Math.random() - 0.5);
    room.fiftyFiftyHidden = wrongIndices.slice(0, 2);
    room.fiftyFiftyUsed[slot] = true;
  } else {
    // "passar": avança 1 degrau sem resposta (1x por jogador)
    const next = nextLadderIndex(room.ladderIndex);
    if (next === undefined) {
      // no topo, passar não faz sentido
      throw badRequest('Já está no topo da escada.');
    }
    room.ladderIndex = next;
    room.fiftyFiftyUsed[slot] = true;
    room.currentTurn = room.currentTurn === 'host' ? 'challenger' : 'host';
    await markQuestionUsed(room.currentQuestion);
    await armQuestion(room);
  }

  await room.save();
  return buildPublicState(code);
}

async function markQuestionUsed(questionId: Types.ObjectId | null): Promise<void> {
  if (!questionId) return;
  await QuizQuestion.updateOne({ _id: questionId }, { $inc: { usedCount: 1 } });
}

/**
 * Finaliza a partida e distribui pontos (fonte de verdade do servidor).
 * `loserSlot` é o jogador eliminado (timeout/errada) ou o perdedor.
 */
async function resolveFinish(
  room: BattleRoomDocument,
  loserSlot: PlayerSlot,
  reason: 'wrong' | 'timeout' | 'correct-top' | 'left',
): Promise<void> {
  const loserId =
    loserSlot === 'host' ? room.host : room.challenger;
  const winnerId =
    loserSlot === 'host' ? room.challenger : room.host;

  // sem oponente na sala (só o host, e ele perdeu/abandonou) → encerra sem pontos
  if (!loserId || !winnerId) {
    room.status = 'finished';
    room.finishReason = reason;
    room.pointsAwarded = 0;
    room.consolationPoints = 0;
    room.finishedAt = new Date();
    room.currentQuestion = null;
    room.answerDeadline = null;
    await room.save();
    return;
  }

  // pontos: vencedor recebe pelo degrau atual; perdedor pelo checkpoint
  const winPoints = pointsForWin(room.ladderIndex);
  const lossPoints = pointsForLoss(room.ladderIndex);

  room.status = 'finished';
  room.finishReason = reason;
  room.winner = winnerId;
  room.loser = loserId;
  room.pointsAwarded = winPoints;
  room.consolationPoints = lossPoints;
  room.finishedAt = new Date();
  room.currentQuestion = null;
  room.answerDeadline = null;
  await room.save();

  await recordBattleResult({
    winnerId: winnerId.toString(),
    loserId: loserId.toString(),
    winPoints,
    lossPoints,
  });
}

/**
 * Timeout de pergunta — chamado pelo timer do socket.
 * O jogador da vez é eliminado.
 */
export async function resolveTimeout(code: string): Promise<RoomPublicState> {
  const room = await BattleRoom.findOne({ code });
  if (!room) throw notFound('Sala não encontrada.');
  if (room.status !== 'live') return buildPublicState(code);

  // só dispara se realmente expirou (evita corrida com resposta válida)
  if (!room.answerDeadline || Date.now() <= room.answerDeadline.getTime()) {
    return buildPublicState(code);
  }

  await resolveFinish(room, room.currentTurn, 'timeout');
  return buildPublicState(code);
}

/**
 * Abandono: encerra a partida no estado atual.
 */
export async function leaveRoom(code: string, userId: string): Promise<RoomPublicState> {
  const room = await BattleRoom.findOne({ code });
  if (!room) throw notFound('Sala não encontrada.');
  if (room.status === 'finished') return buildPublicState(code);

  const slot = slotOf(room, userId);
  if (!slot) throw notFound('Você não participa desta sala.');

  if (room.status === 'live') {
    await resolveFinish(room, slot, 'left');
  } else {
    // ainda em espera: remove o participante e encerra
    room.status = 'finished';
    room.finishReason = 'left';
    room.finishedAt = new Date();
    await room.save();
  }

  return buildPublicState(code);
}

/**
 * Busca uma sala em espera para "quick match" (polling no cliente).
 */
export async function findWaitingRoom(): Promise<string | null> {
  const room = await BattleRoom.findOne({ status: 'waiting' }).select('code');
  return room?.code ?? null;
}

/**
 * Top N de salas finalizadas + resultado (leaderboard de batalhas).
 */
export async function battlesLeaderboard(limit = 10) {
  type LeanPlayer = { _id: string; username: string; points: number; level: number };
  type LeanRoom = {
    _id: string;
    code: string;
    finishedAt: Date | null;
    finishReason: string | null;
    pointsAwarded: number;
    consolationPoints: number;
    winner: LeanPlayer | null;
    loser: LeanPlayer | null;
  };

  const rooms = (await BattleRoom.find({ status: 'finished' })
    .sort({ finishedAt: -1 })
    .limit(limit)
    .populate('winner', 'username points level')
    .populate('loser', 'username points level')
    .lean()) as unknown as LeanRoom[];

  return rooms.map((r) => ({
    code: r.code,
    finishedAt: r.finishedAt,
    reason: r.finishReason,
    pointsAwarded: r.pointsAwarded,
    consolationPoints: r.consolationPoints,
    winner: r.winner
      ? { username: r.winner.username, points: r.winner.points, level: r.winner.level }
      : null,
    loser: r.loser
      ? { username: r.loser.username, points: r.loser.points, level: r.loser.level }
      : null,
  }));
}
