import { Schema, model, Types } from 'mongoose';

export interface WalkthroughDoc {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  game: Types.ObjectId;
  body: string; // markdown com capítulos (#)
  tags: string[];
  author: Types.ObjectId;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const walkthroughSchema = new Schema<WalkthroughDoc>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, index: true },
    game: {
      type: Schema.Types.ObjectId,
      ref: 'Game',
      required: true,
      index: true,
    },
    body: { type: String, required: true },
    tags: { type: [String], default: [] },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    views: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const Walkthrough = model<HydratedDocument<WalkthroughDoc>>('Walkthrough', walkthroughSchema);

export type WalkthroughDocDocument = HydratedDocument<WalkthroughDoc>;
