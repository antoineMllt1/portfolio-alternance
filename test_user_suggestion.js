import { GoogleGenerativeAI } from "@google/generative-ai";

async function verify() {
  const genAI = new GoogleGenerativeAI("AIzaSyCHIZff3oyGRNiGJaxfIBf1OdLoabG76kQ");
  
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
