const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables before using process.env (.env ഫയലിൽ നിന്ന് environment variables ലോഡ് ചെയ്യുന്നു)
dotenv.config();

const app = express();

// Trust reverse proxy headers when deployed behind Render
app.set('trust proxy', 1);

// Parse and normalize allowed CORS origins (comma-separated CLIENT_URL supported)
const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '');
const rawClientUrls = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map(normalizeOrigin).filter(Boolean)
  : [];

const allowedOrigins =
  rawClientUrls.length > 0
    ? rawClientUrls
    : process.env.NODE_ENV === 'production'
      ? []
      : ['http://localhost:5173'];

// Enable CORS for allowed frontend client origins (Frontend-ൽ നിന്നുള്ള requests അനുവദിക്കാൻ CORS സജ്ജീകരിക്കുന്നു)
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (e.g., Postman, curl, Render health checks)
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }

      const corsError = new Error('Not allowed by CORS policy');
      corsError.statusCode = 403;
      return callback(corsError);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 204,
  })
);

// Parse incoming JSON request bodies (JSON ഡാറ്റ വായിക്കാൻ express.json ഉപയോഗിക്കുന്നു)
app.use(express.json());

// Health-check route to verify the backend server and DB state (സെർവർ പ്രവർത്തനം പരിശോധിക്കുന്ന route)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SmartCRM API is running',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Mount authentication and customer routes (Authentication, Customer routes ബന്ധിപ്പിക്കുന്നു)
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);

// 404 handler followed by centralized error-handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

/**
 * Connect to MongoDB first, then start the Express server once.
 * ഡാറ്റാബേസ് connection വിജയകരമായ ശേഷം മാത്രമേ സെർവർ start ചെയ്യൂ.
 */
const startServer = async () => {
  try {
    if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing in production environment');
    }
    if (process.env.NODE_ENV === 'production' && allowedOrigins.length === 0) {
      throw new Error('CLIENT_URL is missing in production environment');
    }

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
