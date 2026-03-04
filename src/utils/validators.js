// Validation utilities
const validators = {
  isValidEmail: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },
  isValidPhone: (phone) => {
    const regex = /^\d{10,15}$/;
    return regex.test(phone);
  },
  isValidPassword: (password) => {
    return password && password.length >= 8;
  }
};

module.exports = validators;
