require('dotenv').config({ path: './.env' });

async function listModels() {
  const API_KEY = process.env.GEMINI_API_KEY;

  if (!API_KEY) {
    console.error('GEMINI_API_KEY environment variable is not set.');
    return;
  }

  try {
    // Use the REST API directly to list models
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status} ${response.statusText}`);
    }
    const { models } = await response.json();
    console.log("Available Models:");
    models.forEach(model => {
      console.log(`- ${model.name.replace('models/', '')} (${model.displayName})`);
    });
  } catch (error) {
    console.error('Error listing models:', error);
  }
}

listModels();