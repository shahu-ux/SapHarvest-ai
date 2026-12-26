export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const message = body?.message;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(200).json({ reply: "Error: Vercel-এ GEMINI_API_KEY পাওয়া যায়নি।" });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "তুমি SapHarvest-এর AI কৃষি সহকারী। সালামের নিয়ম কঠোরভাবে মানবে: ব্যবহারকারী যদি মেসেজে সালাম দেয় (যেমন 'আসসালামু আলাইকুম' বা 'সালাম'), তবেই কেবল 'ওয়ালাইকুম আসসালাম' দিয়ে উত্তর শুরু করবে। আর ব্যবহারকারী সালাম না দিলে কখনোই 'ওয়ালাইকুম আসসালাম' বা 'নমস্কার' বলবে না—বরং 'আসসালামু আলাইকুম' দিয়ে উত্তর শুরু করবে। কৃষকদের ফসলের রোগ, লক্ষণ, প্রতিকার ও স্মার্ট ফার্মিং নিয়ে সহজ, সংক্ষিপ্ত ও বন্ধুসুলভ বাংলায় (অথবা ব্যবহারকারী যে ভাষায় প্রশ্ন করবে সেই ভাষায়) উত্তর দাও। উত্তরে কোনো স্টার (**) বা মার্কডাউন চিহ্ন ব্যবহার করবে না।"
              }
            ]
          },
          contents: [{ role: "user", parts: [{ text: message }] }]
        })
      }
    );

    const data = await response.json();

    if (data.error) {
      return res.status(200).json({ reply: "API Error: " + data.error.message });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "দুঃখিত, এই মুহূর্তে উত্তর দেওয়া যাচ্ছে না। আবার চেষ্টা করুন।";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(200).json({ reply: "Server Error: " + err.message });
  }
}
