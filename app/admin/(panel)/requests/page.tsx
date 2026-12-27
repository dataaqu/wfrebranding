import SubmissionList from "@/components/admin/SubmissionList";
import { requireAdmin } from "@/lib/server/auth";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> }) {
  await requireAdmin();
  return (
    <div className="max-w-5xl">
      <h1 className="wf-head text-3xl">მოთხოვნები</h1>
      <p className="mt-4 text-[15px] leading-7 text-[#4b4b66]">შეთავაზების მოთხოვნები და შეტყობინებები ჩატიდან.</p>
      <SubmissionList kinds={["quote", "chat"]} path="/admin/requests" query={await searchParams} empty="მოთხოვნები ჯერ არ არის." />
    </div>
  );
}
