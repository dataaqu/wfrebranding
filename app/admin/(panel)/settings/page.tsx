import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/server/auth";
import { canMailAnyone, mailReady } from "@/lib/server/mail";
import { getFormSettings } from "@/lib/server/settings";

export default async function SettingsPage() {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <h1 className="wf-head text-3xl">პარამეტრები</h1>
      {!canMailAnyone() && <p className="mt-6 bg-[#fef3c7] p-5 text-[14px] leading-6 text-[#713f12]">{mailReady() ? "სატესტო რეჟიმი: მეილები მხოლოდ Resend-ის ანგარიშის მფლობელს მისდის. სხვა მისამართები და კანდიდატის დადასტურება დომენის დადასტურების შემდეგ ამუშავდება." : "მეილის გაგზავნის სერვისი ჯერ დაკავშირებული არ არის. ფორმები ინახება და ადმინში ჩანს, მეილი კი ჯერ არ იგზავნება."}</p>}
      <SettingsForm {...await getFormSettings()} />
    </div>
  );
}
