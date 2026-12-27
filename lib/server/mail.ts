import "server-only";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_URL } from "../site";

/* Email through Resend's HTTPS API (Railway blocks SMTP on small plans).
   RESEND_API_KEY: from resend.com. MAIL_FROM: "WEFORWARD <…@our-domain>", set only once the domain is verified there;
   until then Resend's test sender is used, which delivers only to the Resend account's own address. */
/** With `content_id` it is a picture inside the email (<img src="cid:…">), not a file under it. */
export type Attachment = { filename: string; content: string; content_type?: string; content_id?: string };
export type Mail = { to: string[]; replyTo?: string; subject: string; html: string; text: string; attachments?: Attachment[] };
export const mailReady = () => !!process.env.RESEND_API_KEY;
/** Can we write to anyone (applicants), not just to ourselves? */
export const canMailAnyone = () => mailReady() && !!process.env.MAIL_FROM;

/** `key`: the same key never sends twice within 24 hours. Throws when the email was not accepted. */
export async function sendMail(key: string, m: Mail) {
  const body = JSON.stringify({ from: process.env.MAIL_FROM || "WEFORWARD <onboarding@resend.dev>", to: m.to, reply_to: m.replyTo, subject: m.subject.replace(/[\r\n]+/g, " ").slice(0, 200), html: m.html, text: m.text, attachments: m.attachments });
  const res = await fetch(process.env.RESEND_URL ?? "https://api.resend.com/emails", {
    method: "POST", body, signal: AbortSignal.timeout(30_000),
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `${key}-${createHash("sha256").update(body).digest("hex").slice(0, 16)}` },
  });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/* The look of our emails: tables and inline styles only (Outlook, Gmail), Arial for the text. The header is a picture drawn by
   scripts/email-art.mjs, a different colour and sign for each kind; it travels inside the email, so it shows without a server. */
const NAVY = "#04042b", PURPLE = "#644ff2", LIME = "#d5f476", LILAC = "#f3f2fd", MUTED = "#6f6e88", FONT = "font-family:Arial,Helvetica,sans-serif";
const HEAD = { quote: LIME, cv: PURPLE, chat: NAVY, "thanks-ka": NAVY, "thanks-en": NAVY };
export type Letter = {
  art: keyof typeof HEAD; lang: "ka" | "en";
  /** What the header picture says; read out, and shown where pictures are off. */ title: string;
  heading?: string; rows?: { label: string; value: string; href?: string }[]; message?: string; file?: string;
};
export async function layout({ art, lang, title, heading, rows = [], message, file }: Letter): Promise<Pick<Mail, "html" | "text"> & { attachments: Attachment[] }> {
  const slogan = lang === "ka" ? "შენ უკვეთავ. ჩვენ ჩამოგვაქვს." : "YOU DEAL. WE DELIVER.", site = `${SITE_URL}${art === "thanks-ka" ? "/ka" : ""}`;
  const line = (html: string, pad: string) => `<tr><td style="padding:${pad};${FONT}">${html}</td></tr>`, lines = (s: string) => esc(s).replace(/\r?\n/g, "<br>"), wrap = "word-break:break-word;overflow-wrap:anywhere";
  const body = [
    heading && line(`<h1 style="margin:0;font-size:26px;line-height:1.3;color:${NAVY};${wrap}">${esc(heading)}</h1>`, "32px 32px 0"),
    rows.length && line(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.map(({ label, value, href }) => `<tr><td style="padding:12px 16px 12px 0;border-bottom:1px solid #e4e1ff;width:96px;vertical-align:top;${FONT};font-size:14px;line-height:22px;color:${MUTED}">${esc(label)}</td><td style="padding:12px 0;border-bottom:1px solid #e4e1ff;vertical-align:top;${FONT};font-size:16px;line-height:22px;font-weight:bold;color:${NAVY};${wrap}">${href ? `<a href="${esc(href)}" style="color:${PURPLE};text-decoration:none">${esc(value)}</a>` : esc(value)}</td></tr>`).join("")}</table>`, "16px 32px 0"),
    // the visitor's words stand in a box; our own (no heading above them) are plain text
    message && !heading && line(`<div style="font-size:17px;line-height:28px;color:${NAVY}">${lines(message)}</div>`, "36px 32px 0"),
    message && heading && line(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${LILAC}" style="padding:20px;background:${LILAC};border-left:4px solid ${HEAD[art]};${FONT};font-size:16px;line-height:26px;color:${NAVY};${wrap}">${lines(message)}</td></tr></table>`, "28px 32px 0"),
    file && line(`<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${NAVY}" style="padding:8px 10px;background:${NAVY};${FONT};font-size:12px;font-weight:bold;color:${LIME}">CV</td><td style="padding:0 0 0 12px;${FONT};font-size:14px;line-height:20px;color:${NAVY};${wrap}">${esc(file)}<br><span style="color:${MUTED}">ფაილი წერილს ერთვის</span></td></tr></table>`, "24px 32px 0"),
  ].filter(Boolean).join("");
  return {
    html: `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head><body style="margin:0;padding:0;background:${LILAC}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${LILAC}" style="background:${LILAC}"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;text-align:left"><tr><td style="font-size:0;line-height:0"><img src="cid:header" width="600" alt="${esc(title)}" style="display:block;width:100%;height:auto;border:0;${FONT};font-size:26px;line-height:80px;font-weight:bold;text-align:center;color:${NAVY}"></td></tr><tr><td bgcolor="#ffffff" style="background:#ffffff"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}<tr><td style="height:36px;font-size:0;line-height:0">&nbsp;</td></tr></table></td></tr><tr><td bgcolor="${NAVY}" style="padding:24px 32px;background:${NAVY};${FONT};font-size:14px;line-height:22px;font-weight:bold;color:#ffffff">${slogan}<br><a href="${site}" style="color:${LIME};text-decoration:none">www.weforward.ge</a></td></tr></table></td></tr></table></body></html>`,
    text: [title, heading, rows.map((r) => `${r.label}: ${r.value}`).join("\n"), message, file && `CV: ${file}`, `${slogan}\n${site}`].filter(Boolean).join("\n\n"),
    attachments: [{ filename: "weforward.png", content: await readFile(join(process.cwd(), "public/assets/email", `${art}.png`), "base64"), content_type: "image/png", content_id: "header" }],
  };
}
