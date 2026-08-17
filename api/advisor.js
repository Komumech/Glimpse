module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { lat, lon } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing from environment variables.");
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured on Vercel' });
  }

  try {
    const prompt = `You are an expert astronomical advisor for the August 28, 2026 partial lunar eclipse. The user's coordinates are Latitude: ${lat || 'unknown'}, Longitude: ${lon || 'unknown'}. Peak visibility is at 5:12 AM WAT. Provide a concise, engaging, and scientifically accurate viewing recommendation (under 50 words), mentioning the western horizon. Return strict JSON format with fields: "spot" (short title of recommended viewing spot type) and "advice" (the description).`;

    // Updated model endpoint to gemini-2.5-flash
    const apiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      console.error("Google Gemini API error response:", data);
      return res.status(500).json({ error: data.error?.message || 'Gemini API rejected request' });
    }

    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!resultText) {
      throw new Error('Invalid response structure from Gemini');
    }

    const parsed = JSON.parse(resultText);
    return res.status(200).json(parsed);

  } catch (err) {
    console.error("Serverless function error:", err);
    return res.status(500).json({ error: err.message || 'Failed to generate AI recommendation' });
  }
};