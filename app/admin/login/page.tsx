import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { currentAdmin } from "@/lib/server/auth";

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-svh place-items-center bg-ink-950 px-5 py-10">
      <LoginForm />
    </main>
  );
}
