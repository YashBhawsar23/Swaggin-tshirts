import bcrypt from 'bcryptjs';

/**
 * Build initial seed users strictly from environment variables.
 * No hardcoded default admin or demo passwords are shipped in source control.
 */
export function buildSeedUsers() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required to seed an admin account.'
    );
  }

  if (adminPassword.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
  }

  return [
    {
      name: process.env.ADMIN_NAME?.trim() || 'Swaggin Admin',
      email: adminEmail,
      password: bcrypt.hashSync(adminPassword, 10),
      isAdmin: true,
    },
  ];
}

export default buildSeedUsers;
