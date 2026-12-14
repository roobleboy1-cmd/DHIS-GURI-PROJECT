import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const notificationSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    type: { type: String, default: 'info' },
    isRead: { type: Boolean, default: false, index: true },
    referenceId: { type: String, default: null },
    referenceType: { type: String, default: null },
  },
  buildexaSchemaOptions()
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
