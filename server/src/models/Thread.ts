import { Schema, model, Types } from 'mongoose';

export interface ThreadDoc {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  category: Types.ObjectId;
  author: Types.ObjectId;
  body: string;
  tags: string[];
  upvotes: Types.ObjectId[];
  upvotesCount: number;
  views: number;
  repliesCount: number;
  lastReplyAt: Date | null;
  pinned: boolean;
  locked: boolean;
  flagged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const threadSchema = new Schema<ThreadDoc>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, index: true },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'ForumCategory',
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    body: { type: String, required: true },
    tags: { type: [String], default: [] },
    upvotes: { type: [Schema.Types.ObjectId], default: [] },
    upvotesCount: { type: Number, default: 0, min: 0 },
    views: { type: Number, default: 0, min: 0 },
    repliesCount: { type: Number, default: 0, min: 0 },
    lastReplyAt: { type: Date, default: null },
    pinned: { type: Boolean, default: false },
    locked: { type: Boolean, default: false },
    flagged: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Thread = model<HydratedDocument<ThreadDoc>>('Thread', threadSchema);

export type ThreadDocDocument = HydratedDocument<ThreadDoc>;
