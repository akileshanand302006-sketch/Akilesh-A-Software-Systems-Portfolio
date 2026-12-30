import mongoose from 'mongoose';

const AIConversationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    title: {
      type: String,
      default: 'New Conversation',
      trim: true,
      maxlength: 120,
    },
    summary: {
      type: String,
      default: '',
      maxlength: 600,
    },
    activeSection: {
      type: String,
      default: 'home',
      trim: true,
    },
    visitorHint: {
      type: String,
      default: '',
      maxlength: 200,
    },
    messageCount: {
      type: Number,
      default: 0,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.AIConversation ||
  mongoose.model('AIConversation', AIConversationSchema);
