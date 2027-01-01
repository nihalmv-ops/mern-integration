const dns = require('dns');
const mongoose = require('mongoose');

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Throws an error if MONGO_URI is missing or connection fails so the server does not start.
 * Environment variable-ൽ നിന്നുള്ള MONGO_URI ഉപയോഗിച്ച് MongoDB-യുമായി ബന്ധിപ്പിക്കുന്നു.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is missing in environment variables');
  }

  // On some Windows setups Node DNS defaults to loopback (127.0.0.1), causing mongodb+srv:// SRV lookups to fail.
  // Windows-ൽ loopback DNS കാരണം Atlas SRV lookup തടസ്സപ്പെട്ടാൽ public DNS ഉപയോഗിക്കുന്നു.
  if (mongoUri.startsWith('mongodb+srv://')) {
    const currentDns = dns.getServers();
    const onlyLoopback =
      currentDns.length > 0 &&
      currentDns.every((ip) => ip === '127.0.0.1' || ip === '::1');
    if (onlyLoopback) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
  }

  try {
    // Mongoose v9 uses modern defaults; no deprecated options needed
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully');
  } catch (error) {
    // Log only the error message — never log the URI or credentials
    // സുരക്ഷയ്ക്കായി connection string-ഉം credentials-ഉം log ചെയ്യുന്നില്ല
    console.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
