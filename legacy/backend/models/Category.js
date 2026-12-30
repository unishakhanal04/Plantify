import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true, lowercase: true },
  description: { type: String, required: true, trim: true, maxlength: 300 },
  image: { type: String, required: true, trim: true }
}, { timestamps: true });

export default mongoose.model('Category', categorySchema);
