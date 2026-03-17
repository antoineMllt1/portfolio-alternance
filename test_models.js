import { GoogleGenerativeAI } from "@google/generative-ai";

async function verify() {
  const genAI = new GoogleGenerativeAI("AIzaSyCHIZff3oyGRNiGJaxfIBf1OdLoabG76kQ");
  const modelNames = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.0-pro", "gemini-pro"];
  
  for (const name of modelNames) {
    try {
      const model = genAI.getGenerativeModel({ model: name });
      const result = await model.generateContent("hello");
      console.log(`SUCCESS with ${name}:`, result.response.text().substring(0, 20));
      return;
    } catch (e) {
      console.log(`FAILED with ${name}: ${e.message}`);
    }
  }
}

verify();
