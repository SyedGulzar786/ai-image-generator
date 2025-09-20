import { useState } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) return alert("Please enter a prompt.");
    setLoading(true);
    setImageUrl("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) throw new Error("API error");
      const data = await res.json();

      setImageUrl(data.url);
    } catch (err) {
      console.error(err);
      alert("Failed to generate image.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-2xl text-center">
        <h1 className="text-3xl font-bold mb-4">AI Image Generator</h1>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows="4"
          className="w-full p-3 border border-gray-300 rounded-lg mb-4"
          placeholder="Enter your detailed image description..."
        />
        <button
          onClick={handleGenerate}
          className="w-full bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-blue-700 transition"
        >
          {loading ? "Generating..." : "Generate Image"}
        </button>

        <div className="mt-6 h-96 flex items-center justify-center bg-gray-200 rounded-lg overflow-hidden">
          {imageUrl ? (
            <img src={imageUrl} alt="Generated" className="w-full h-full object-contain" />

          ) : (
            <span className="text-gray-500">Your image will appear here.</span>
          )}
        </div>
      </div>
    </div>
  );
}
