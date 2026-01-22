require('dotenv').config(); // Load environment variables first

const express = require('express');
const cors = require('cors'); // For handling Cross-Origin Resource Sharing
const nameRoutes = require('./routes/names');
const aiRoutes = require('./routes/ai');
const { connectToDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allow frontend to make requests
app.use(express.json()); // Enable parsing JSON bodies

// Routes
app.use('/api/names', nameRoutes);
app.use('/api/ai', aiRoutes);

// Simple root route
app.get('/', (req, res) => {
  res.send('Baby Name AI Backend is running!');
});

const startServer = async () => {
  try {
    console.log("Attempting to connect to database...");
    await connectToDb();
    console.log("Database connected successfully. Starting server...");
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("CRITICAL STARTUP ERROR:", error);
    process.exit(1);
  }
};

// Start the server only if this file is run directly
if (require.main === module) {
  startServer();
}

module.exports = app; // Export the app for testing