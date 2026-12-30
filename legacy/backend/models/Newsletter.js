import mongoose from 'mongoose';

const newsletterSchema = new mongoose.Schema({
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, match: /^\S+@\S+\.\S+$/ },
  subscribedAt: { type: Date, default: Date.now }
}, { versionKey: false });

export default mongoose.model('Newsletter', newsletterSchema);
