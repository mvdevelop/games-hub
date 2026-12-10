import { Schema, model, Types, HydratedDocument } from 'mongoose';

export interface RefreshTokenEntry {
  tokenHash: string;
  createdAt: Date;
}

export type UserRole = 'user' | 'admin';

export interface Badge {
  code: string;
  name: string;
  earnedAt: Date;
}

export interface UserDoc {
  _id: Types.ObjectId;
  username: string;
  displayName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl: string | null;

  // Gamificação
  points: number;
  xp: number;
  level: number;
  currentStreak: number;
  bestStreak: number;
  badges: Badge[];
  quizzesCompleted: number;
  battlesWon: number;
  battlesLost: number;

  refreshTokens: RefreshTokenEntry[];
  lastActiveAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDoc>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/,
    },
    displayName: { type: String, required: true, trim: true, maxlength: 60 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    avatarUrl: { type: String, default: null },

    points: { type: Number, default: 0, min: 0 },
    xp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1, min: 1 },
    currentStreak: { type: Number, default: 0, min: 0 },
    bestStreak: { type: Number, default: 0, min: 0 },
    badges: [
      {
        code: String,
        name: String,
        earnedAt: { type: Date, default: Date.now },
      },
    ],
    quizzesCompleted: { type: Number, default: 0, min: 0 },
    battlesWon: { type: Number, default: 0, min: 0 },
    battlesLost: { type: Number, default: 0, min: 0 },

    refreshTokens: [
      {
        tokenHash: String,
        createdAt: Date,
      },
    ],
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

userSchema.index({ points: -1 }); // leaderboard

export const User = model<UserDoc>('User', userSchema);


export type UserDocument = HydratedDocument<UserDoc>;
