import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IFaq extends Document {
  question: string;
  answer: string;
  answerFormat: "text" | "html";
  sortOrder: number;
  isActive: boolean;
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const faqSchema = new Schema<IFaq>(
  {
    question: { type: String, required: true, trim: true, maxlength: 300 },
    answer: { type: String, required: true, trim: true, maxlength: 5000 },
    answerFormat: { type: String, enum: ["text", "html"], default: "text" },
    sortOrder: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
    isSystem: { type: Boolean, default: false, select: false },
  },
  { timestamps: true, versionKey: false }
);

faqSchema.index({ isActive: 1, sortOrder: 1, createdAt: 1 });

const Faq: Model<IFaq> =
  (mongoose.models.Faq as Model<IFaq>) ||
  mongoose.model<IFaq>("Faq", faqSchema);

export default Faq;
