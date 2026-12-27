import Sidebar from "@/components/admin/Sidebar";
import { requireAdmin } from "@/lib/server/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <Sidebar email={me.email} />
      <main className="px-5 py-8 md:px-10 md:py-12">{children}</main>
    </div>
  );
}
