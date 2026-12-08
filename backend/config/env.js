export function validateEnv() {
  const required = ['MONGO_URI', 'JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }

  if (
    process.env.NODE_ENV === 'production' &&
    process.env.JWT_SECRET.length < 24
  ) {
    throw new Error(
      'JWT_SECRET must be at least 24 characters in production mode.'
    );
  }
}
