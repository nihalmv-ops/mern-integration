const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load environment variables before using process.env (.env ഫയലിൽ നിന്ന് environment variables ലോഡ് ചെയ്യുന്നു)
dotenv.config();

const app = express();

// Enable CORS for frontend client requests (Frontend-ൽ നിന്നുള്ള requests അനുവദിക്കാൻ CORS സജ്ജീകരിക്കുന്നു)
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Parse incoming JSON request bodies (JSON ഡാറ്റ വായിക്കാൻ express.json ഉപയോഗിക്കുന്നു)
app.use(express.json());

// Health-check route to verify the backend server is live (സെർവർ പ്രവർത്തിക്കുന്നുണ്ടോ എന്ന് പരിശോധിക്കുന്ന route)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SmartCRM API is running',
  });
});

// Handle unmatched routes (നിലവിലില്ലാത്ത routes വന്നാൽ 404 error നൽകുന്നു)
app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Centralized error-handling middleware (എല്ലാ errors-ഉം ഒരുമിച്ച് കൈകാര്യം ചെയ്യുന്ന middleware)
app.use((err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  }

  // MongoDB duplicate index constraint error (ഉദാഹരണത്തിന് ഒരേ email വീണ്ടും വന്നാൽ)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || {}).join(', ');
    message = duplicateFields
      ? `Duplicate value for field(s): ${duplicateFields}`
      : 'Duplicate key error';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
});

const PORT = process.env.PORT || 5000;

/**
 * Connect to MongoDB first, then start the Express server once.
 * ഡാറ്റാബേസ് connection വിജയകരമായ ശേഷം മാത്രമേ സെർവർ start ചെയ്യൂ.
 */
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`SmartCRM server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Server startup aborted: ${error.message}`);
    process.exit(1);
  }
};

// Prevent duplicate server instances if app.js is imported by tests or scripts
if (require.main === module) {
  startServer();
}

module.exports = app;
