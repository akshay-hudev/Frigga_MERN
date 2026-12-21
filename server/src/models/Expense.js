import mongoose from 'mongoose';
import { CATEGORIES } from '../utils/categories.js';

const expenseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    // Stored in the smallest sensible unit (rupees with 2 decimals), rounded on write.
    amount: { type: Number, required: true, min: 0.01, set: (v) => Math.round(v * 100) / 100 },
    category: { type: String, required: true, enum: CATEGORIES },
    date: { type: Date, required: true },
    note: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

// Most queries are "this user's expenses, newest first", optionally within a date range.
expenseSchema.index({ user: 1, date: -1 });

expenseSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Expense = mongoose.model('Expense', expenseSchema);
