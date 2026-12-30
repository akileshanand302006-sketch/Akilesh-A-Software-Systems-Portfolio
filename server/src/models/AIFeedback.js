import mongoose from 'mongoose';

const AIFeedbackSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    messageId: { type: String, required: true },
    rating: { type: String, enum: ['up', 'down'], required: true },
    language: { type: String, default: 'en' },
    comment: { type: String, default: '', maxlength: 500 },
  },
  { timestamps: true, collection: 'agent_feedback' }
);

export default mongoose.models.AIFeedback ||
  mongoose.model('AIFeedback', AIFeedbackSchema);
