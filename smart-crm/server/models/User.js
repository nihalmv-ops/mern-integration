const mongoose = require('mongoose');

// Schema for registered CRM users (CRM ഉപയോക്താക്കളുടെ വിവരങ്ങൾ സൂക്ഷിക്കുന്ന Schema)
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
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
