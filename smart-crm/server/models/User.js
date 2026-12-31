const mongoose = require('mongoose');

// Schema for registered CRM users (CRM ഉപയോക്താക്കളുടെ വിവരങ്ങൾ സൂക്ഷിക്കുന്ന Schema)
// Note: Passwords are hashed in authController using bcryptjs before saving.
// Never store plaintext passwords, and avoid pre-save hooks here to prevent double hashing.
// സുരക്ഷയ്ക്കായി password ഒരിക്കലും plaintext ആയി സേവ് ചെയ്യരുത്; controller-ൽ hash ചെയ്ത ശേഷമാണ് സേവ് ചെയ്യുന്നത്.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      validate: {
        // bcrypt processes up to 72 UTF-8 bytes; hashed bcrypt output is 60 bytes
        validator: (value) => Buffer.byteLength(value, 'utf8') <= 72,
        message: 'Password cannot exceed 72 UTF-8 bytes',
      },
      // Exclude password from query results by default (സാധാരണ queries-ൽ password തിരികെ നൽകാതിരിക്കാൻ)
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Reuse existing compiled model if already registered to avoid OverwriteModelError
const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;
