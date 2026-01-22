// Assuming this is your routes file (e.g., api/aiRoutes.js or similar)
const express = require("express");
const router = express.Router();
const { generateNames } = require("../services/geminiService");
const crypto = require("crypto");

// Simple in-memory rate limiter
const rateLimitMap = new Map();

const DAILY_LIMIT = 10; // Max generations per user per day

// Helper function to build the prompt for the AI
function buildBabyNamePrompt(userData) {
  const {
    gender,
    origin,
    themes,
    startsWith,
    count, // Defaulting to 6 for now
  } = userData;

  let prompt = `Generate ${count || 6} baby names.`;

  // Add gender preference
  if (gender) {
    prompt += ` They should be ${gender}-gender.`;
  }

  // Add origin/culture preferences
  if (origin) {
    prompt += ` The names should have ${origin} origin.`;
  }

  // Add themes/meaning/vibe
  if (themes && themes.length > 0) {
    if (themes.length === 1) {
      prompt += ` They should convey a ${themes[0].replace(/_/g, " ")} vibe.`;
    } else {
      prompt += ` They should evoke feelings of ${themes
        .map((t) => t.replace(/_/g, " "))
        .join(", ")}.`;
    }
  }

  // Add starting letter constraint
  if (startsWith) {
    prompt += ` Each name must start with the letter "${startsWith.toUpperCase()}".`;
  }

  // Final instruction for the AI
  prompt += ` Provide the names as a JSON array of objects, each with a "name" key and optionally a "meaning" key. For example: [{"name": "Name1", "meaning": "Meaning1"}, {"name": "Name2", "meaning": "Meaning2"}].`;
  // If you want origins in the response, you'd add: "and optionally an "origin" key"

  return prompt;
}

// Updated Route
router.post("/generate-names", async (req, res) => {
  // Destructure the expected fields from the frontend's request body
  const {
    gender,
    origin,
    themes,
    startsWith,
    count, // This will be 5 from the frontend, but good to pass explicitly
    userId,
  } = req.body;

  // --- Input Validation ---
  const allowedGenders = ["boy", "girl", "neutral"];
  if (gender && !allowedGenders.includes(gender)) {
    return res.status(400).json({ error: "Invalid gender provided." });
  }

  if (count !== undefined) {
    const parsedCount = parseInt(count, 10);
    if (isNaN(parsedCount) || parsedCount < 1 || parsedCount > 10) {
      return res.status(400).json({ error: "Count must be a number between 1 and 10." });
    }
    req.body.count = parsedCount; // Use the parsed integer
  }

  if (startsWith && (typeof startsWith !== 'string' || startsWith.length !== 1 || !/^[a-zA-Z]$/.test(startsWith))) {
    return res.status(400).json({ error: "StartsWith must be a single alphabet character." });
  }

  if (origin && (typeof origin !== 'string' || origin.length > 50)) {
    return res.status(400).json({ error: "Origin must be a string and not exceed 50 characters." });
  }

  if (themes) {
    if (!Array.isArray(themes)) {
      return res.status(400).json({ error: "Themes must be an array of strings." });
    }
  }
  // ------------------------

  // --- Rate Limiting Logic ---
  // Use userId if available, otherwise fallback to IP address
  let limitKey = userId;
  if (!limitKey) {
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    // Hash the IP to protect user privacy (GDPR compliance) while still identifying the client
    limitKey = crypto.createHash('sha256').update(clientIp).digest('hex');
  }
  
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  
  // Get existing usage or initialize
  const userUsage = rateLimitMap.get(limitKey) || { count: 0, startTime: now };

  // Reset counter if 24 hours have passed
  if (now - userUsage.startTime > oneDay) {
    userUsage.count = 0;
    userUsage.startTime = now;
  }

  if (userUsage.count >= DAILY_LIMIT) {
    console.warn(`Rate limit exceeded for ${limitKey}`);
    return res.status(429).json({ error: "You have reached your daily limit for name generations. Please try again tomorrow!" });
  }
  // ---------------------------

  // Basic validation: At least gender or some other core preference should be provided
  if (!gender && !origin && (!themes || themes.length === 0)) {
    return res
      .status(400)
      .json({
        error: "Please provide at least gender, origin, or theme preferences.",
      });
  }

  try {
    // Build the AI prompt using the extracted user data
    const aiPrompt = buildBabyNamePrompt({
      gender,
      origin,
      themes,
      startsWith,
      count,
    });

    const generatedNamesRaw = await generateNames(aiPrompt);
    let generatedNames;

    try {
      // Clean up potential Markdown formatting from the AI response
      const cleanedResponse = generatedNamesRaw.replace(/```json|```/g, '').trim();
      generatedNames = JSON.parse(cleanedResponse);
    } catch (error) {
      console.error("Failed to parse AI response:", error);
      console.error("Raw AI response:", generatedNamesRaw);
      return res.status(500).json({ error: "Failed to generate names. Please try again." });
    }

    if (
      !Array.isArray(generatedNames) ||
      generatedNames.some((n) => typeof n !== "object" || !n.name)
    ) {
      console.warn("AI response not in expected format:", generatedNames);
      return res
        .status(500)
        .json({ error: "AI did not return names in the expected format." });
    }

    // Increment usage count only on success
    userUsage.count++;
    rateLimitMap.set(limitKey, userUsage);

    res.json({ names: generatedNames });
  } catch (error) {
    console.error("Error in /api/ai/generate-names:", error);
    // Ensure error response is consistent
    res
      .status(500)
      .json({
        error:
          error.message ||
          "Failed to generate names due to an internal server error.",
      });
  }
});

module.exports = router;
