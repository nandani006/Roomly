export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim());
};

export const countDigits = (value = '') => String(value).replace(/\D/g, '').length;

export const isValidPhone = (phone) => {
  const digits = countDigits(phone);
  return digits >= 10 && digits <= 15;
};

export const validateMinLength = (value, minLen) =>
  typeof value === 'string' && value.trim().length >= minLen;
