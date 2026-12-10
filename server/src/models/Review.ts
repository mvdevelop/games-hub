import { Schema, model, Types } from 'mongoose';

export interface ReviewDoc {
  _id: Types.ObjectId;
  game: Types.ObjectId;
  author: Types.ObjectId;
  rating: number; // 1-10
  text: string;
  pros: string[];
  cons: string[];
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<ReviewDoc>(
  {
    game: {
      type: Schema.Types.ObjectId,
      ref: 'Game',
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: { type: Number, required: true, min: 1, max: 10 },
    text: { type: String, required: true, trim: true, maxlength: 4000 },
    pros: { type: [String], default: [] },
    cons: { type: [String], default: [] },
  },
  { timestamps: true },
);

// 1 review por usuário por jogo
reviewSchema.index({ game: 1, author: 1 }, { unique: true });

export const Review = model<HydratedDocument<ReviewDoc>>('Review', reviewSchema);

export type ReviewDocDocument = HydratedDocument<ReviewDoc>;
