import Faq from "../models/Faq.model";

const defaultFaqs = [
  {
    question: "Can I return or exchange lingerie after delivery?",
    answer: "No. Due to hygiene and intimate-apparel safety standards, delivered items are not eligible for return or exchange. Damaged, defective or wrong-item claims are handled separately.",
  },
  {
    question: "What should I do if I receive a damaged or wrong item?",
    answer: "Email support@hivrasoft.com within 48 hours of delivery with your Order ID, clear photos or video of the issue, and photos of the outer packaging and shipping label.",
  },
  {
    question: "How long does delivery take within India?",
    answer: "Domestic orders usually arrive within 3–7 business days after dispatch, depending on your location.",
  },
  {
    question: "When will my order be dispatched?",
    answer: "Orders are typically dispatched within 24–48 hours, excluding Sundays and public holidays.",
  },
  {
    question: "Do you offer free shipping?",
    answer: "Yes. Free shipping is available on eligible orders above ₹1,499.",
  },
  {
    question: "How do I track my order?",
    answer: "After dispatch, a tracking ID is sent by email or SMS. You can use that ID on our website or the courier partner’s tracking portal.",
  },
  {
    question: "Can I cancel an order?",
    answer: "Cancellation is possible within 6 hours of order placement or before dispatch, whichever is earlier. Orders cannot be cancelled after they are handed to the courier.",
  },
  {
    question: "Do you store card or bank details?",
    answer: "No. Payment data is handled through secure, PCI-compliant third-party payment gateways.",
  },
  {
    question: "How can I contact Hivrasoft support?",
    answer: "Email support@hivrasoft.com and include your Order ID whenever your question relates to an existing order.",
  },
];

/** One-time migration of the previous hard-coded storefront FAQ into MongoDB. */
export async function initializeFaqs(): Promise<void> {
  const seeded = await Faq.findOne({ isSystem: true }).select("_id").lean();
  if (seeded) return;

  const existingFaqs = await Faq.countDocuments({ isSystem: { $ne: true } });
  if (existingFaqs === 0) {
    await Faq.insertMany(defaultFaqs.map((faq, index) => ({
      ...faq,
      sortOrder: (index + 1) * 10,
      isActive: true,
    })));
  }

  await Faq.create({
    question: "__faq_defaults_migrated__",
    answer: "System marker",
    isActive: false,
    isSystem: true,
  });
}
