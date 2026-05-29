import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    // Optional: absent for accounts created via an OAuth provider (e.g. Google).
    passwordHash: { type: String, default: null },
    role: { type: String, enum: ['admin', 'editor'], default: 'admin' },
    avatarUrl: { type: String, default: null },
    // OAuth linkage. googleId is the Google account's stable subject ("sub").
    googleId: { type: String, default: null },
    provider: { type: String, enum: ['local', 'google'], default: 'local' },
    lastLoginAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  },
);

// Unique per Google account, but only indexed for users that actually have one.
userSchema.index({ googleId: 1 }, { unique: true, sparse: true });

userSchema.statics.hashPassword = function hashPassword(plain) {
  return bcrypt.hash(plain, 12);
};

userSchema.methods.comparePassword = function comparePassword(plain) {
  // OAuth-only accounts have no local password.
  if (!this.passwordHash) return Promise.resolve(false);
  return bcrypt.compare(plain, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
