export function validateEnv() {
  const required = ['MONGO_URI', 'JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }

  if (process.env.NODE_ENV === 'production') {
    if (
      process.env.JWT_SECRET.length < 24 ||
      process.env.JWT_SECRET.includes('replace_with')
    ) {
      throw new Error(
        'JWT_SECRET must be a strong secret of at least 24 characters in production mode.'
      );
    }

    const hasRzpId = Boolean(process.env.RAZORPAY_KEY_ID);
    const hasRzpSecret = Boolean(process.env.RAZORPAY_KEY_SECRET);
    if (hasRzpId !== hasRzpSecret) {
      throw new Error(
        'Both RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured together.'
      );
    }
  }
}
