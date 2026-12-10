import { Schema, model } from 'mongoose';

export interface ForumCategoryDoc {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const forumCategorySchema = new Schema<ForumCategoryDoc>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '', trim: true },
    sortOrder: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const ForumCategory = model<HydratedDocument<ForumCategoryDoc>>(
  'ForumCategory',
  forumCategorySchema,
);

export type ForumCategoryDocDocument = HydratedDocument<ForumCategoryDoc>;
