import type { Request, Response } from "express";
import mongoose from "mongoose";
import sanitizeHtml from "sanitize-html";
import Faq from "../models/Faq.model";

const FAQ_HTML_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "a"],
  allowedAttributes: { a: ["href", "target", "rel"] },
  allowedSchemes: ["http", "https", "mailto"],
  transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true) },
};

function faqInput(body: any) {
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  const answerFormat: "html" | "text" = body?.answerFormat === "html" ? "html" : "text";
  const rawAnswer = typeof body?.answer === "string" ? body.answer.trim() : "";
  const answer = answerFormat === "html" ? sanitizeHtml(rawAnswer, FAQ_HTML_OPTIONS).trim() : rawAnswer;
  if (!question || question.length > 300) throw new Error("Question is required and must be at most 300 characters.");
  if (!answer || answer.length > 5000) throw new Error("Answer is required and must be at most 5000 characters.");
  const sortOrder = Number(body?.sortOrder ?? 0);
  if (!Number.isInteger(sortOrder) || sortOrder < 0) throw new Error("Display order must be a non-negative whole number.");
  return { question, answer, answerFormat, sortOrder, isActive: body?.isActive !== false };
}

export async function listPublicFaqs(_req: Request, res: Response) {
  const faqs = await Faq.find({ isActive: true, isSystem: { $ne: true } })
    .select("question answer answerFormat sortOrder")
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();
  res.setHeader("Cache-Control", "no-store");
  return res.json({ success: true, faqs: faqs.map((faq) => ({ ...faq, answerFormat: faq.answerFormat || "text" })) });
}

export async function listAdminFaqs(_req: Request, res: Response) {
  const faqs = await Faq.find({ isSystem: { $ne: true } })
    .select("question answer answerFormat sortOrder isActive createdAt updatedAt")
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();
  return res.json({ success: true, faqs: faqs.map((faq) => ({ ...faq, answerFormat: faq.answerFormat || "text" })) });
}

export async function createAdminFaq(req: Request, res: Response) {
  try {
    const faq = await Faq.create(faqInput(req.body));
    return res.status(201).json({ success: true, faq });
  } catch (error) {
    return res.status(400).json({ success: false, message: error instanceof Error ? error.message : "Unable to create FAQ." });
  }
}

export async function updateAdminFaq(req: Request, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid FAQ ID." });
  try {
    const faq = await Faq.findOneAndUpdate(
      { _id: req.params.id, isSystem: { $ne: true } },
      faqInput(req.body),
      { new: true, runValidators: true }
    );
    if (!faq) return res.status(404).json({ success: false, message: "FAQ not found." });
    return res.json({ success: true, faq });
  } catch (error) {
    return res.status(400).json({ success: false, message: error instanceof Error ? error.message : "Unable to update FAQ." });
  }
}

export async function deleteAdminFaq(req: Request, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid FAQ ID." });
  const result = await Faq.deleteOne({ _id: req.params.id, isSystem: { $ne: true } });
  if (!result.deletedCount) return res.status(404).json({ success: false, message: "FAQ not found." });
  return res.json({ success: true });
}
