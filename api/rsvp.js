const { put, list, get } = require("@vercel/blob");
const { createHash, timingSafeEqual } = require("node:crypto");

const modes = ["कार / टैक्सी", "ट्रेन", "बस", "फ़्लाइट", "स्थानीय", "अन्य"];

function validate(body) {
  const { name, guests, arrivalDate, arrivalTime, travelMode, travelNumber = "" } = body || {};
  if (typeof name !== "string" || !name.trim() || name.length > 100 ||
      typeof travelNumber !== "string" || travelNumber.length > 60 ||
      !Number.isInteger(guests) || guests < 1 || guests > 20 ||
      !["15 फ़रवरी 2027", "16 फ़रवरी 2027"].includes(arrivalDate) ||
      typeof arrivalTime !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(arrivalTime) ||
      !modes.includes(travelMode)) return null;
  return { name: name.trim(), guests, arrivalDate, arrivalTime, travelMode, travelNumber: travelNumber.trim() };
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  try {
    if (req.method === "POST") {
      if (!req.headers["content-type"]?.startsWith("application/json")) return res.status(415).end();
      const entry = validate(req.body);
      if (!entry) return res.status(400).end();
      const json = JSON.stringify(entry);
      const id = createHash("sha256").update(json).digest("hex");
      await put("arrivals/" + id + ".json", json, {
        access: "private", contentType: "application/json", allowOverwrite: true
      });
      return res.status(204).end();
    }
    if (req.method !== "GET") return res.status(405).end();
    const key = process.env.RSVP_ADMIN_KEY?.trim();
    const header = Buffer.from(req.headers.authorization || "");
    const expected = Buffer.from("Bearer " + key);
    if (!key || header.length !== expected.length || !timingSafeEqual(header, expected)) {
      return res.status(401).end();
    }
    const page = await list({ prefix: "arrivals/", limit: 40, cursor: req.query.cursor || undefined });
    const entries = await Promise.all(page.blobs.map(async ({ pathname }) => {
      const file = await get(pathname, { access: "private" });
      if (!file || file.statusCode !== 200) throw Error("Incomplete response");
      return new Response(file.stream).json();
    }));
    return res.json({ entries, cursor: page.hasMore ? page.cursor : null });
  } catch {
    return res.status(503).json({ error: "RSVP storage unavailable" });
  }
};
