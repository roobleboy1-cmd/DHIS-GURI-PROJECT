/**
 * Shared Mongoose schema options for BUILDEXA models.
 * Exposes `id` alongside `_id` and hides internal `__v` on JSON serialization.
 */
export const buildexaSchemaOptions = (extra = {}) => ({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret) => {
      ret.id = ret._id.toString();
      delete ret.__v;
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: (_doc, ret) => {
      ret.id = ret._id.toString();
      delete ret.__v;
      return ret;
    },
  },
  ...extra,
});
