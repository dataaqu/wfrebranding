// Stands in for api.resend.com: keeps what was "sent". Subjects or recipients containing "fail" are refused while /fail is on.
import { createServer } from "node:http";
const sent = [], keys = new Set();
let failing = "";
createServer(async (req, res) => {
  let body = "";
  for await (const c of req) body += c;
  const reply = (code, data) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
  if (req.url === "/sent") return reply(200, sent);
  if (req.url === "/fail") { failing = body; return reply(200, {}); }
  if (req.headers.authorization !== "Bearer test-key") return reply(401, { message: "bad key" });
  if (failing && body.includes(failing)) return reply(500, { message: "down" });
  const key = req.headers["idempotency-key"];
  if (!keys.has(key)) { keys.add(key); sent.push(JSON.parse(body)); }
  reply(200, { id: key });
}).listen(3101);
