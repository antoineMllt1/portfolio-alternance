import { GoogleGenerativeAI } from "@google/generative-ai";

function requireApiKey() {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GOOGLE_API_KEY or VITE_GEMINI_API_KEY in the environment.");
  }
  return apiKey;
}

async function listModels() {
  const genAI = new GoogleGenerativeAI(requireApiKey());
  try {
    const models = await genAI.listModels();
    console.log("AVAILABLE MODELS:");
    models.forEach((model) => console.log(model.name));
  } catch (e) {
    console.error("ListModels failed:", e.message);
  }
}

listModels();
