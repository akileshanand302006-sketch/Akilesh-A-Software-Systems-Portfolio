import mongoose from 'mongoose';

const AIPendingActionSchema = new mongoose.Schema(
  {
    actionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    approvalTokenHash: {
      type: String,
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    toolName: {
      type: String,
      enum: ['submit_contact_message'],
      required: true,
    },
    payload: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      subject: { type: String, required: true, trim: true },
      message: { type: String, required: true, trim: true },
    },
    status: {
      type: String,
      enum: ['PENDING', 'EXECUTED', 'REJECTED', 'FAILED'],
      default: 'PENDING',
    },
    resultMessage: {
      type: String,
      default: '',
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 10 * 60 * 1000), // 10-minute strict TTL
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
    collection: 'agent_approvals',
  }
);

export default mongoose.models.AIPendingAction ||
  mongoose.model('AIPendingAction', AIPendingActionSchema);
