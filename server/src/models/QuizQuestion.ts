import { Schema, model, Types, HydratedDocument } from 'mongoose';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface QuizQuestionDoc {
  _id: Types.ObjectId;
  category: string; // 'geral' | 'fps' | 'rpg' | 'esports' | ...
  difficulty: Difficulty;
  question: string;
  options: string[]; // sempre 4
  correctIndex: number; // 0-3
  explanation: string;
  battleEligible: boolean;
  usedCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const quizQuestionSchema = new Schema<QuizQuestionDoc>(
  {
    category: { type: String, required: true, index: true },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
      index: true,
    },
    question: { type: String, required: true },
    options: {
      type: [String],
      required: true,
      validate: [(v: string[]) => v.length === 4, 'options deve ter 4 itens'],
    },
    correctIndex: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
      select: false, // nunca vaza para a API pública
    },
    explanation: { type: String, default: '' },
    battleEligible: { type: Boolean, default: false, index: true },
    usedCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

// consulta otimizada p/ sorteio
quizQuestionSchema.index({ category: 1, difficulty: 1, battleEligible: 1 });

export const QuizQuestion = model<QuizQuestionDoc>(
  'QuizQuestion',
  quizQuestionSchema,
);


export type QuizQuestionDocument = HydratedDocument<QuizQuestionDoc>;
