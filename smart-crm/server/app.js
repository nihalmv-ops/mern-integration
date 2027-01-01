const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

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
