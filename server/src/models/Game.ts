import { Schema, model, Types } from 'mongoose';

export type Platform =
  | 'pc'
  | 'ps5'
  | 'ps4'
  | 'xbox-series-x'
  | 'xbox-one'
  | 'switch'
  | 'mobile'
  | 'web';

export interface GameDoc {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  story: string; // "história do game" (markdown)
  posterUrl: string | null;
  coverUrl: string | null;
  genres: string[];
  platforms: Platform[];
  releaseDate: Date;
  developer: string;
  publisher: string;
  mvpdbId: string | null;
  averageScore: number; // denormalizado (recalculado em createReview)
  reviewsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const gameSchema = new Schema<GameDoc>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    story: { type: String, default: '' },
    posterUrl: { type: String, default: null },
    coverUrl: { type: String, default: null },
    genres: { type: [String], default: [], index: true },
    platforms: { type: [String], default: [] },
    releaseDate: { type: Date, required: true },
    developer: { type: String, default: '' },
    publisher: { type: String, default: '' },
    mvpdbId: { type: String, default: null },
    averageScore: { type: Number, default: 0, min: 0, max: 10 },
    reviewsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const Game = model<HydratedDocument<GameDoc>>('Game', gameSchema);

export type GameDocDocument = HydratedDocument<GameDoc>;
