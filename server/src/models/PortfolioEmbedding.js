import mongoose from 'mongoose';

const PortfolioEmbeddingSchema = new mongoose.Schema(
  {
    docId: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    embedding: { type: [Number], required: true },
    model: { type: String, required: true },
    version: { type: String, default: 'v1' },
    dimensions: { type: Number, required: true },
    contentHash: { type: String, required: true },
  },
  { timestamps: true, collection: 'portfolio_embeddings' }
);

export default mongoose.models.PortfolioEmbedding ||
  mongoose.model('PortfolioEmbedding', PortfolioEmbeddingSchema);
