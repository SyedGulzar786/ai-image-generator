export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    // 1. Request image generation
    const genResponse = await fetch("https://stablehorde.net/api/v2/generate/async", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": "0000000000", // anonymous free key (optional: register for your own)
      },
      body: JSON.stringify({
        prompt,
        params: { width: 512, height: 512, steps: 20 },
        nsfw: false,
      }),
    });

    const genResult = await genResponse.json();

    if (!genResult.id) {
      return res.status(500).json({ error: "Failed to start generation", genResult });
    }

    const generationId = genResult.id;

    // 2. Poll until image is ready
    let imageUrl = null;
    for (let i = 0; i < 20; i++) { // max ~60s wait
      await new Promise((r) => setTimeout(r, 3000));

      const checkResponse = await fetch(
        `https://stablehorde.net/api/v2/generate/status/${generationId}`
      );
      const checkResult = await checkResponse.json();

      if (checkResult.done && checkResult.generations && checkResult.generations.length > 0) {
        imageUrl = checkResult.generations[0].img;
        break;
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: "Image generation timed out" });
    }

    return res.status(200).json({ url: imageUrl });
  } catch (error) {
    console.error("Stable Horde API error:", error);
    return res.status(500).json({ error: "Image generation failed" });
  }
}
