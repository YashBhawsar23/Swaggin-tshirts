import mongoose from 'mongoose';

const newsletterSchema = mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    consentGiven: {
      type: Boolean,
      required: true,
      validate: {
        validator: (v) => v === true,
        message: 'Explicit newsletter consent is required',
      },
    },
    source: {
      type: String,
      default: 'homepage',
    },
  },
  {
    timestamps: true,
  }
);

const NewsletterSubscriber = mongoose.model(
  'NewsletterSubscriber',
  newsletterSchema
);

export default NewsletterSubscriber;
