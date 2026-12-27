/* The three public forms, shared by the pages and the server. */
export const KINDS = ["cv", "quote", "chat"] as const;
export type Kind = (typeof KINDS)[number];
export const isKind = (v: unknown): v is Kind => KINDS.includes(v as Kind);
export const CV_MAX_MB = 5;
export const isEmail = (s: string) => s.length <= 200 && /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:".]{2,}$/.test(s);

/** Any usual way of writing a number: spaces, dashes, brackets, a leading +; at least six digits. */
export const isPhone = (s: string) => /^\+?[0-9 ().-]+$/.test(s) && s.replace(/\D/g, "").length >= 6;

/** Sends a form. "ok" only once the server has really stored it; otherwise what went wrong. */
export async function sendForm(kind: Kind, lang: "en" | "ka", form: FormData): Promise<"ok" | "limit" | "file" | "error"> {
  form.set("lang", lang);
  const res = await fetch(`/api/forms/${kind}`, { method: "POST", body: form }).catch(() => null);
  return res?.ok ? "ok" : res?.status === 429 ? "limit" : res?.status === 415 || res?.status === 413 ? "file" : "error";
}
export const FORM_ERRORS = {
  en: { limit: "Too many messages in a short time. Please try again in a few minutes.", file: "We couldn’t read this file. Please upload a PDF, DOC or DOCX up to 5 MB.", error: "It wasn’t sent. Please check your connection and try again." },
  ka: { limit: "მცირე დროში ძალიან ბევრი შეტყობინება გაიგზავნა. სცადეთ რამდენიმე წუთში.", file: "ფაილი ვერ წავიკითხეთ. ატვირთეთ PDF, DOC ან DOCX, მაქსიმუმ 5 MB.", error: "ვერ გაიგზავნა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან." },
};
