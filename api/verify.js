export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "method not allowed" });
  }

  const { code } = req.body || {};
  if (typeof code !== "string") {
    return res.status(400).json({ ok: false });
  }

  const normalized = code.trim().toLowerCase().replace(/\s+/g, " ");
  
  // ดึงรหัสจาก Environment Variable ของ Vercel
  const expected = (process.env.ACCESS_CODE || "").trim().toLowerCase().replace(/\s+/g, " ");

  if (!expected) return res.status(500).json({ ok: false, error: "server not configured" });

  const a = Buffer.from(normalized);
  const b = Buffer.from(expected);
  const match = a.length === b.length && a.equals(b);

  if (!match) {
    await new Promise(r => setTimeout(r, 400));
    return res.status(401).json({ ok: false });
  }

  const token = crypto.randomUUID();
  res.setHeader("Set-Cookie",
    `zen_session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=3600${
      process.env.NODE_ENV === "production" ? "; Secure" : ""
    }`);
    
  return res.status(200).json({ ok: true });
}
