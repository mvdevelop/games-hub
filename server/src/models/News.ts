import { Schema, model, Types } from 'mongoose';

export interface NewsDoc {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  excerpt: string;
  body: string; // markdown
  imageUrl: string | null;
  category: string; // 'esports' | 'releases' | 'indie' | 'industry' | ...
  tags: string[];
  author: Types.ObjectId;
  featured: boolean;
  publishedAt: Date;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const newsSchema = new Schema<NewsDoc>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, required: true, trim: true, maxlength: 300 },
    body: { type: String, required: true },
    imageUrl: { type: String, default: null },
    category: { type: String, required: true, index: true },
    tags: { type: [String], default: [] },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    featured: { type: Boolean, default: false },
    publishedAt: { type: Date, default: Date.now },
    views: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const News = model<HydratedDocument<NewsDoc>>('News', newsSchema);

export type NewsDocDocument = HydratedDocument<NewsDoc>;
