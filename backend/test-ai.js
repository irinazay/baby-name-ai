require('dotenv').config();
const { generateNames } = require('./services/geminiService');

(async () => {
  // This prompt requests the specific structure for your UI Cards
  const prompt = `
    Generate 3 baby names for a girl that sound 'Strong and powerful'.
    Return a JSON array where each object has these fields:
    - name
    - meaning
    - origin
    - explanation (why it fits 'Strong and powerful')
  `;

  try {
    const jsonResponse = await generateNames(prompt);
    const parsed = JSON.parse(jsonResponse);
    console.log("\n--- Parsed JSON Object (Success!) ---");
    console.log(parsed);
  } catch (error) {
    console.error("Test failed:", error);
  }
})();