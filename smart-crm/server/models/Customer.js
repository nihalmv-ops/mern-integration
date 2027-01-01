const mongoose = require('mongoose');

// Schema for customer & lead records managed by a user (ഉപഭോക്താക്കളുടെ വിവരങ്ങൾ സൂക്ഷിക്കുന്ന Schema)
const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      minlength: [2, 'Customer name must be at least 2 characters long'],
      maxlength: [100, 'Customer name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Customer email is required'],
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [
        /^(?=(?:.*\d){7,15})[+\d\s()-]{7,20}$/,
        'Please provide a valid phone number',
      ],
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['Lead', 'Active', 'Inactive'],
        message: 'Status must be Lead, Active, or Inactive',
      },
      default: 'Lead',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator user reference is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent the same user from creating duplicate customers with the same email
// ഒരേ ഉപയോക്താവിന് ഒരേ email-ൽ ഒന്നിലധികം customer records ഉണ്ടാക്കുന്നത് തടയുന്നു
customerSchema.index({ createdBy: 1, email: 1 }, { unique: true });

// Speed up listing a user's customers sorted by newest first
customerSchema.index({ createdBy: 1, createdAt: -1 });

// Reuse existing compiled model if already registered to avoid OverwriteModelError
const Customer =
  mongoose.models.Customer || mongoose.model('Customer', customerSchema);

module.exports = Customer;
