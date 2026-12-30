import mongoose from 'mongoose';

const ToolEventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    label: { type: String, default: '' },
    status: {
      type: String,
      enum: ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'AWAITING_APPROVAL'],
      default: 'COMPLETED',
    },
    summary: { type: String, default: '' },
    durationMs: { type: Number, default: 0 },
  },
  { _id: false }
);

const AIMessageSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: 12000,
    },
    toolEvents: {
      type: [ToolEventSchema],
      default: [],
    },
    uiCards: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    suggestions: {
      type: [String],
      default: [],
    },
    provider: {
      type: String,
      default: 'grounded',
    },
  },
  {
    timestamps: true,
  }
);

AIMessageSchema.index({ sessionId: 1, createdAt: 1 });

export default mongoose.models.AIMessage ||
  mongoose.model('AIMessage', AIMessageSchema);
