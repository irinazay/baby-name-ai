const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateNames(promptText) {
  console.log("Generating names with Gemini...", promptText);
  try {
    // Use JSON mode to ensure the output is always valid JSON
    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
      generationConfig: { responseMimeType: "application/json" }
    });
    const result = await model.generateContent(promptText);
    const response = result.response;
    // With responseMimeType, the text is guaranteed to be a JSON string
    return response.text();
  } catch (error) {
    console.error("Error generating names with Gemini:", error);

    // Ensure we throw an error for Rate Limits so the frontend shows the alert
    if (error.message && error.message.includes("429")) {
      throw new Error("The AI service is currently busy (Rate Limit). Please try again later.");
    }
    throw error;
  }
}

// This is the critical line for the export
module.exports = { generateNames };
