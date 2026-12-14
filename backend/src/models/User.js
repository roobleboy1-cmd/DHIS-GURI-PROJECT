import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

export const USER_ROLES = ['admin', 'contractor', 'engineer', 'worker', 'client'];

const userSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'client',
      index: true,
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  buildexaSchemaOptions()
);

const User = mongoose.model('User', userSchema);
export default User;
