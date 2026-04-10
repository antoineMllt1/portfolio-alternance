import { GoogleGenerativeAI } from "@google/generative-ai";

function requireApiKey() {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GOOGLE_API_KEY or VITE_GEMINI_API_KEY in the environment.");
  }
  return apiKey;
}

async function diagnose() {
  const genAI = new GoogleGenerativeAI(requireApiKey());

  const tests = [
    { model: "gemini-1.5-flash", version: "v1beta", sys: true },
    { model: "gemini-1.5-flash", version: "v1", sys: false },
    { model: "gemini-pro", version: "v1beta", sys: true },
    { model: "gemini-pro", version: "v1", sys: false },
  ];

  for (const t of tests) {
    try {
      console.log(`Testing: ${t.model} on ${t.version} (sysInstruction: ${t.sys})`);
      const config = { model: t.model };
      if (t.sys) config.systemInstruction = "You are a helpful assistant.";

      const model = genAI.getGenerativeModel(config, { apiVersion: t.version });
      const result = await model.generateContent("hi");
      console.log(`  SUCCESS: ${result.response.text().substring(0, 30)}`);
    } catch (e) {
      console.log(`  FAILED: [${e.constructor.name}] ${e.message}`);
    }
  }
}

diagnose();
