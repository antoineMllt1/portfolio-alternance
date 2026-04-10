import { GoogleGenerativeAI } from "@google/generative-ai";

function requireApiKey() {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GOOGLE_API_KEY or VITE_GEMINI_API_KEY in the environment.");
  }
  return apiKey;
}

async function verify() {
  const genAI = new GoogleGenerativeAI(requireApiKey());

  // Try exactly what user suggested or similar working aliases
  const tests = [
    { name: "gemini-flash-latest", version: "v1beta", sys: true },
    { name: "gemini-1.5-flash", version: "v1beta", sys: true },
    { name: "gemini-pro", version: "v1beta", sys: true }
  ];

  for (const t of tests) {
    try {
      console.log(`TESTING: ${t.name} on ${t.version}`);
      const model = genAI.getGenerativeModel({ model: t.name, systemInstruction: "Be brief." }, { apiVersion: t.version });
      const result = await model.generateContent("Hi");
      console.log(`  -> SUCCESS: ${result.response.text().substring(0, 30)}`);
      return t.name;
    } catch (e) {
      console.log(`  -> FAILED: ${e.message}`);
    }
  }
}

verify();
