import { GoogleGenerativeAI } from "@google/generative-ai";

async function listModels() {
  const genAI = new GoogleGenerativeAI("AIzaSyCHIZff3oyGRNiGJaxfIBf1OdLoabG76kQ");
  try {
    const models = await genAI.listModels();
    console.log("AVAILABLE MODELS:");
    models.forEach(m => console.log(m.name));
  } catch (e) {
    console.error("ListModels failed:", e.message);
  }
}

listModels();
