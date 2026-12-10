import { Schema, model, Types } from 'mongoose';

export interface LeaderboardSnapshotDoc {
  _id: Types.ObjectId;
  season: string; // ex.: '2026-S1'
  rank: number;
  user: Types.ObjectId;
  points: number;
  createdAt: Date;
}

const snapshotSchema = new Schema<LeaderboardSnapshotDoc>(
  {
    season: { type: String, required: true, index: true },
    rank: { type: Number, required: true, min: 1 },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    points: { type: Number, required: true, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

snapshotSchema.index({ season: 1, rank: 1 }, { unique: true });

export const LeaderboardSnapshot = model<HydratedDocument<LeaderboardSnapshotDoc>>(
  'LeaderboardSnapshot',
  snapshotSchema,
);

export type LeaderboardSnapshotDocDocument = HydratedDocument<LeaderboardSnapshotDoc>;
