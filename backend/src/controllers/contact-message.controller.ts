import type { Request, Response } from "express";
import mongoose from "mongoose";
import ContactMessage from "../models/ContactMessage.model";

const clean = (value: unknown) => String(value ?? "").trim();

export async function createContactMessage(req: Request, res: Response) {
  const fullName = clean(req.body?.fullName || req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const rawPhone = clean(req.body?.phone).replace(/^\+91\s*/, "");
  const phone = rawPhone.replace(/[\s()-]/g, "");
  const subject = clean(req.body?.subject);
  const message = clean(req.body?.message);

  if (fullName.length < 2 || fullName.length > 120) {
    return res.status(400).json({ success: false, message: "Enter your name (2 to 120 characters)." });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: "Enter a valid email address." });
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ success: false, message: "Enter a valid 10-digit Indian mobile number." });
  }
  if (subject.length > 200 || message.length > 5000) {
    return res.status(400).json({ success: false, message: "Subject or message is too long." });
  }

  try {
    const contactMessage = await ContactMessage.create({ fullName, email, phone: `+91${phone}`, subject, message });
    return res.status(201).json({ success: true, message: "Your message has been sent. Our team will reply within 24 hours.", id: contactMessage._id });
  } catch (error) {
    return res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Unable to save your message." });
  }
}

export async function listContactMessagesAdmin(req: Request, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)));
    const search = clean(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const query = search ? { $or: [
      { fullName: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
      { subject: { $regex: search, $options: "i" } },
      { message: { $regex: search, $options: "i" } },
    ] } : {};
    const [messages, total] = await Promise.all([
      ContactMessage.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      ContactMessage.countDocuments(query),
    ]);
    return res.json({ success: true, messages, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Unable to load contact messages." });
  }
}

export async function getContactMessageAdmin(req: Request, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid contact message ID." });
  try {
    const contactMessage = await ContactMessage.findById(req.params.id).lean();
    if (!contactMessage) return res.status(404).json({ success: false, message: "Contact message not found." });
    return res.json({ success: true, contactMessage });
  } catch (error) {
    return res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Unable to load contact message." });
  }
}
