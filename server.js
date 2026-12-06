const http = require("http"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 3000;
const KEY = process.env.AI_API_KEY;
const MODEL = process.env.MODEL || "gemini-flash-latest";
if (!KEY) { console.error("AI_API_KEY topilmadi (.env yoki hosting sozlamalarida kiriting)"); process.exit(1); }

const hits = new Map(); // oddiy limit: bir IP soatiga 20 ta tekshiruv
const limited = ip => { const n = Date.now(), a = (hits.get(ip) || []).filter(t => n - t < 36e5); a.push(n); hits.set(ip, a); return a.length > 20; };

function buildPrompt({ task, topic, text }) {
  const t1 = task === "1";
  return `You are a strict, fair IELTS Writing examiner. The candidate wrote IELTS Academic Writing Task ${t1 ? 1 : 2}.
${t1 ? "The attached image is the task question. Read it yourself (chart, table, map or process) and check that the answer accurately reports its data." : "Topic: " + topic}
Candidate's writing:
"""${text}"""
Score the 4 official criteria (${t1 ? "Task Achievement" : "Task Response"}, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy), bands 0-9 in 0.5 steps.
Write all explanations in English.
Return ONLY JSON: {"overall":number,"criteria":[{"name":string,"band":number,"comment":string}],"strengths":[string],"improvements":[string],"corrected":string}
"corrected" is an improved English version of the candidate's writing.`;
}

async function check(b) {
  const parts = [];
  if (b.task === "1") {
    const m = /^data:(image\/(?:png|jpeg|gif|webp));base64,(.+)$/.exec(b.image || "");
    if (!m) throw new Error("image");
    parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
  }
  parts.push({ text: buildPrompt(b) });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": KEY, "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json" } })
  });
  if (!r.ok) throw new Error("api " + r.status + " " + (await r.text()));
  const d = await r.json();
  const s = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
  return JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1));
}

http.createServer(async (req, res) => {
  const send = (code, obj, type = "application/json") => { res.writeHead(code, { "content-type": type }); res.end(type === "application/json" ? JSON.stringify(obj) : obj); };
  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html"))
    return send(200, fs.readFileSync(path.join(__dirname, "public", "index.html")), "text/html; charset=utf-8");
  if (req.method === "POST" && req.url === "/api/check") {
    if (limited(req.socket.remoteAddress)) return send(429, { error: "limit" });
    let raw = ""; let big = false;
    req.on("data", c => { raw += c; if (raw.length > 8e6) { big = true; req.destroy(); } });
    req.on("end", async () => {
      if (big) return;
      try {
        const b = JSON.parse(raw);
        if (!["1", "2"].includes(b.task) || typeof b.text !== "string" || b.text.length > 8000) throw new Error("bad");
        b.topic = String(b.topic || "").slice(0, 1500);
        send(200, await check(b));
      } catch (e) { console.error(e.message); send(500, { error: "failed" }); }
    });
    return;
  }
  send(404, "Not found", "text/plain");
}).listen(PORT, () => console.log("http://localhost:" + PORT));
