/* Draws the headers of our emails (lib/server/mail.ts) into public/assets/email. Mail apps show neither our font nor cut
   corners, so the header is a picture. Run after changing a title or the logo: node scripts/email-art.mjs */
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const b64 = (f, type) => `data:${type};base64,${readFileSync(`public/assets/${f}`).toString("base64")}`;
const src = readFileSync("components/brand/design-system.tsx", "utf8"), pick = (name) => new RegExp(`const ${name} = "([^"]+)"`).exec(src)[1];
const mark = (fill) => ["MARK_BODY", "MARK_DOT_L", "MARK_DOT_R"].map((n) => `<polygon points="${pick(n)}" fill="${fill}"/>`).join("");
const word = [["L_W", 0], ["L_E", 160], ["L_F", 240], ["L_O", 316], ["L_R", 430], ["L_W", 528], ["L_A", 688], ["L_R", 798], ["L_D", 896]];
const logo = (lang, m, w) => lang === "en"
  ? `<svg viewBox="0 0 1240 237" height="38"><g>${mark(m)}</g><g transform="translate(240 76)">${word.map(([n, x]) => `<path d="${pick(n)}" transform="translate(${x} 0)" fill="${w}" fill-rule="evenodd"/>`).join("")}</g></svg>`
  // the Georgian logo is a picture: used as a mask, so that each half takes any colour
  : `<i style="display:block;width:194px;height:38px;background:linear-gradient(90deg,${m} 16.2%,${w} 16.2%);-webkit-mask:url(${b64("logos/logo-header-ka.webp", "image/webp")}) 0 0/194px 38px"></i>`;
const DOC = "M5 2h9l5 5v15H5V2zm8 1.5V8h4.5L13 3.5zM8 12v1.5h8V12H8zm0 3.5V17h8v-1.5H8zm0-7V10h4V8.5H8z", BOX = "M11 1h2v3l7 5H4l7-5V1zM2 10h20v12H2V10zm3 2v8h1.5v-8H5zm3.5 0v8H10v-8H8.5zm3.5 0v8h1.5v-8H12zm3.5 0v8H17v-8h-1.5z";
const BUBBLE = "M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9.5L5 21v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 4v2h10V7H7Zm0 4v2h7v-2H7Z", CHECK = "M9.5 18.5 3 12l2.4-2.4 4.1 4.1 9.1-9.1L21 7z";
const NAVY = "#04042b", PURPLE = "#644ff2", LIME = "#d5f476";
const lime = { bg: LIME, big: "#c6e85e", text: NAVY, mark: PURPLE, tile: NAVY, icon: LIME }, purple = { bg: PURPLE, big: "#735ff5", text: "#fff", mark: "#fff", tile: "#fff", icon: PURPLE }, navy = { bg: NAVY, big: "#12124a", text: "#fff", mark: PURPLE, tile: PURPLE, icon: "#fff" };
const ART = {
  quote: { ...lime, lang: "ka", d: BOX, title: "შეთავაზების<br>მოთხოვნა" },
  cv: { ...purple, lang: "ka", d: DOC, title: "ახალი<br>რეზიუმე" },
  chat: { ...navy, lang: "ka", d: BUBBLE, title: "შეტყობინება<br>ჩატიდან" },
  "thanks-ka": { ...navy, tile: LIME, icon: NAVY, lang: "ka", d: CHECK, title: "შენი რეზიუმე<br>მივიღეთ" },
  "thanks-en": { ...navy, tile: LIME, icon: NAVY, lang: "en", d: CHECK, title: "WE’VE RECEIVED<br>YOUR CV" },
};

mkdirSync("public/assets/email", { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 600, height: 250 }, deviceScaleFactor: 2 });
for (const [name, a] of Object.entries(ART)) {
  await page.setContent(`<style>
    @font-face{font-family:L;src:url(${b64("fonts/loos-wide-bold.woff2", "font/woff2")})}
    @font-face{font-family:L;src:url(${b64("fonts/loos-wide-bold-ka.woff2", "font/woff2")});unicode-range:U+10A0-10FF,U+1C90-1CBF,U+2D00-2D2F}
    *{margin:0;box-sizing:border-box}body{background:transparent}
    div{position:relative;width:600px;height:250px;overflow:hidden;background:${a.bg};clip-path:polygon(0 0,calc(100% - 44px) 0,100% 44px,100% 100%,0 100%)}
    .big{position:absolute;right:-28px;top:-34px;height:380px}.logo{position:absolute;left:32px;top:30px}
    .tile{position:absolute;right:32px;bottom:32px;width:88px;height:88px;padding:20px;background:${a.tile};clip-path:polygon(0 0,calc(100% - 20px) 0,100% 20px,100% 100%,0 100%)}
    h1{position:absolute;left:32px;bottom:28px;font:700 ${a.lang === "en" ? 34 : 38}px/1.18 L;letter-spacing:-.01em;color:${a.text}}</style>
    <div><svg class="big" viewBox="0 0 184 237">${mark(a.big)}</svg><span class="logo">${logo(a.lang, a.mark, a.text)}</span><h1>${a.title}</h1><span class="tile"><svg viewBox="0 0 24 24" width="48" height="48"><path d="${a.d}" fill="${a.icon}" fill-rule="evenodd"/></svg></span></div>`);
  await page.evaluate(() => document.fonts.ready);
  const png = await sharp(await page.screenshot({ omitBackground: true })).png({ palette: true, colours: 64, effort: 10 }).toFile(`public/assets/email/${name}.png`);
  console.log(name, png.size);
}
await browser.close();
