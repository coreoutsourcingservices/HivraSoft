import LeadSubmissionDetail from "@/src/components/Admin/LeadSubmissionDetail";

export default async function ContactMessageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LeadSubmissionDetail kind="contact-messages" id={id} />;
}
