import { Schema, model, Types } from 'mongoose';

export interface ReplyDoc {
  _id: Types.ObjectId;
  thread: Types.ObjectId;
  author: Types.ObjectId;
  body: string;
  upvotes: Types.ObjectId[];
  upvotesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const replySchema = new Schema<ReplyDoc>(
  {
    thread: {
      type: Schema.Types.ObjectId,
      ref: 'Thread',
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    body: { type: String, required: true },
    upvotes: { type: [Schema.Types.ObjectId], default: [] },
    upvotesCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const Reply = model<HydratedDocument<ReplyDoc>>('Reply', replySchema);

export type ReplyDocDocument = HydratedDocument<ReplyDoc>;
