import { requireAdmin } from "@/lib/server/auth";

export default async function AdminHome() {
  const me = await requireAdmin();
  return (
    <div className="max-w-2xl">
      <h1 className="wf-head text-3xl">გამარჯობა, {me.name}</h1>
      <p className="mt-5 text-[16px] leading-7 text-[#4b4b66]">აქედან მართავთ საიტის ბლოგს, ვაკანსიებსა და შემოსულ განაცხადებს.</p>
    </div>
  );
}
