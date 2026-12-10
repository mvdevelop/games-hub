import { Schema, model, Types } from 'mongoose';

export type BattleStatus = 'waiting' | 'live' | 'finished';

export interface Lifelines {
  fiftyFifty: number; // quantas restantes por jogador (0-1)
  skip: number;
}

export interface BattleRoomDoc {
  _id: Types.ObjectId;
  code: string; // 6 chars, único
  host: Types.ObjectId;
  challenger: Types.ObjectId | null;
  status: BattleStatus;

  // Progresso da partida (fonte de verdade do servidor)
  ladderIndex: number;
  currentTurn: 'host' | 'challenger';
  currentQuestion: Types.ObjectId | null;
  questionOptions: string[]; // snapshot p/ resync
  fiftyFiftyUsed: { host: boolean; challenger: boolean };
  skippedUsed: { host: boolean; challenger: boolean };
  /** Índices das opções eliminadas pelo 50:50 da pergunta atual (para resync). */
  fiftyFiftyHidden: number[];
  answerDeadline: Date | null;

  // Resultado
  winner: Types.ObjectId | null;
  loser: Types.ObjectId | null;
  pointsAwarded: number; // para o vencedor
  consolationPoints: number; // para o perdedor
  finishReason: 'correct-top' | 'wrong' | 'timeout' | 'left' | null;

  startedAt: Date | null;
  finishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const battleRoomSchema = new Schema<BattleRoomDoc>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, index: true },
    host: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    challenger: { type: Schema.Types.ObjectId, ref: 'User', default: null },

    status: {
      type: String,
      enum: ['waiting', 'live', 'finished'],
      default: 'waiting',
      index: true,
    },

    ladderIndex: { type: Number, default: 0, min: 0 },
    currentTurn: {
      type: String,
      enum: ['host', 'challenger'],
      default: 'host',
    },
    currentQuestion: { type: Schema.Types.ObjectId, ref: 'QuizQuestion', default: null },
    questionOptions: { type: [String], default: [] },
    fiftyFiftyUsed: {
      host: { type: Boolean, default: false },
      challenger: { type: Boolean, default: false },
    },
    fiftyFiftyHidden: { type: [Number], default: [] },
    answerDeadline: { type: Date, default: null },

    winner: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    loser: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    pointsAwarded: { type: Number, default: 0, min: 0 },
    consolationPoints: { type: Number, default: 0, min: 0 },
    finishReason: {
      type: String,
      enum: ['correct-top', 'wrong', 'timeout', 'left'],
      default: null,
    },

    startedAt: { type: Date, default: null },
    finishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const BattleRoom = model<HydratedDocument<BattleRoomDoc>>('BattleRoom', battleRoomSchema);

export type BattleRoomDocDocument = HydratedDocument<BattleRoomDoc>;
