import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IContactMessage extends Document {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, index: true },
    phone: { type: String, required: true, trim: true, maxlength: 24 },
    subject: { type: String, trim: true, default: "", maxlength: 200 },
    message: { type: String, trim: true, default: "", maxlength: 5000 },
  },
  { timestamps: true, versionKey: false }
);

contactMessageSchema.index({ createdAt: -1 });
contactMessageSchema.index({ fullName: 1, email: 1, phone: 1 });

const ContactMessage: Model<IContactMessage> =
  (mongoose.models.ContactMessage as Model<IContactMessage>) ||
  mongoose.model<IContactMessage>("ContactMessage", contactMessageSchema);

export default ContactMessage;
