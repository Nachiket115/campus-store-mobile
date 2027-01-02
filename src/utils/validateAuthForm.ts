export type AuthMode = 'signup' | 'signin';

export type AuthFields = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthErrors = Partial<AuthFields>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const MIN_PASSWORD_LENGTH = 8;

export function validateAuthForm(mode: AuthMode, fields: AuthFields): AuthErrors {
  const errors: AuthErrors = {};
  const email = fields.email.trim();

  if (!email) errors.email = 'Enter your email.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email, like name@college.edu.';

  if (!fields.password) errors.password = 'Enter your password.';

  if (mode === 'signin') return errors;

  if (!fields.fullName.trim()) errors.fullName = 'Enter your full name.';

  if (fields.password && fields.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (!fields.confirmPassword) errors.confirmPassword = 'Enter your password again.';
  else if (fields.confirmPassword !== fields.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
