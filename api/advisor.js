export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { lat, lon } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured on Vercel' });
  }

  try {
    const prompt = `You are an expert astronomical advisor for the August 28, 2026 partial lunar eclipse. The user's coordinates are Latitude: ${lat}, Longitude: ${lon}. Peak visibility is at 5:12 AM WAT. Provide a concise, engaging, and scientifically accurate viewing recommendation (under 50 words), mentioning the western horizon. Return strict JSON format with fields: "spot" (short title of recommended viewing spot type) and "advice" (the description).`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    const parsed = JSON.parse(resultText);

    return res.status(200).json(parsed);
  } catch (err) {
    console.error("Gemini API error:", err);
    return res.status(500).json({ error: 'Failed to generate AI recommendation' });
  }
}