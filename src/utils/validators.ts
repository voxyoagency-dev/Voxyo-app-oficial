export const validateEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\s/g, '');
  return /^\d{9,15}$/.test(cleaned);
};

export const validatePassword = (password: string): {
  isValid: boolean;
  strength: 'fraca' | 'media' | 'forte';
  errors: string[];
} => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Mínimo 8 caracteres');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Pelo menos 1 letra maiúscula');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Pelo menos 1 número');
  }

  const isValid = errors.length === 0;

  let strength: 'fraca' | 'media' | 'forte' = 'fraca';
  if (isValid) {
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isLong = password.length >= 12;
    if (hasSpecial && isLong) {
      strength = 'forte';
    } else if (hasSpecial || isLong) {
      strength = 'media';
    } else {
      strength = 'media';
    }
  }

  return { isValid, strength, errors };
};

export const validateName = (name: string): boolean => {
  return name.trim().length >= 2;
};

export const passwordsMatch = (password: string, confirm: string): boolean => {
  return password === confirm && password.length > 0;
};
