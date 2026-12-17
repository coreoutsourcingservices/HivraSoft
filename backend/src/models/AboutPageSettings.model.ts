import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface AboutPageImageSetting {
  url: string;
  publicId: string;
  x: number;
  y: number;
  zoom: number;
}

export interface IAboutPageSettings extends Document {
  key: string;
  images: Record<string, AboutPageImageSetting>;
  createdAt: Date;
  updatedAt: Date;
}

const aboutPageSettingsSchema = new Schema<IAboutPageSettings>(
  {
    key: { type: String, default: "about-us", unique: true, index: true },
    images: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, versionKey: false }
);

const AboutPageSettings: Model<IAboutPageSettings> =
  (mongoose.models.AboutPageSettings as Model<IAboutPageSettings>) ||
  mongoose.model<IAboutPageSettings>("AboutPageSettings", aboutPageSettingsSchema);

export default AboutPageSettings;
