import mongoose from 'mongoose';

const PortfolioKnowledgeSchema = new mongoose.Schema(
  {
    docId: { type: String, required: true, unique: true, index: true },
    category: {
      type: String,
      enum: ['profile', 'education', 'skills', 'projects', 'achievements', 'resumes', 'contact', 'journey'],
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    aliases: { type: [String], default: [] },
    keywords: { type: [String], default: [] },
    sourceLabel: { type: String, default: 'Verified portfolio records' },
    sectionId: { type: String, default: 'home' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, collection: 'portfolio_knowledge' }
);

PortfolioKnowledgeSchema.index({ title: 'text', content: 'text', keywords: 'text', aliases: 'text' });

export default mongoose.models.PortfolioKnowledge ||
  mongoose.model('PortfolioKnowledge', PortfolioKnowledgeSchema);
