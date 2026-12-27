import SubmissionList from "@/components/admin/SubmissionList";
import { requireAdmin } from "@/lib/server/auth";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[]; job?: string | string[]; page?: string | string[] }> }) {
  await requireAdmin();
  return (
    <div className="max-w-5xl">
      <h1 className="wf-head text-3xl">რეზიუმეები</h1>
      <p className="mt-4 text-[15px] leading-7 text-[#4b4b66]">საიტიდან გამოგზავნილი რეზიუმეები.</p>
      <SubmissionList kinds={["cv"]} path="/admin/applications" query={await searchParams} empty="რეზიუმეები ჯერ არ არის." />
    </div>
  );
}
