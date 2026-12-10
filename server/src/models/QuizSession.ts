import { Schema, model, Types } from 'mongoose';

export interface QuizSessionDoc {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  category: string;
  difficulty: string;
  correct: number;
  total: number;
  xpAwarded: number;
  dailyDay: string | null; // 'YYYY-MM-DD' (UTC) para o quiz diário; null = sessão normal
  finishedAt: Date;
}

const quizSessionSchema = new Schema<QuizSessionDoc>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
    correct: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    xpAwarded: { type: Number, required: true, min: 0 },
    dailyDay: {
      type: String,
      default: null,
      // 1x por dia por usuário no quiz diário
      sparse: true,
      index: true,
    },
    finishedAt: { type: Date, default: Date.now },
  },
);

// unique no par (user, dailyDay) quando daily (não-nulo)
quizSessionSchema.index(
  { user: 1, dailyDay: 1 },
  { unique: true, sparse: true, partialFilterExpression: { dailyDay: { $type: 'string' } } },
);

export const QuizSession = model<HydratedDocument<QuizSessionDoc>>('QuizSession', quizSessionSchema);

export type QuizSessionDocDocument = HydratedDocument<QuizSessionDoc>;
