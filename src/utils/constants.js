// Application constants
const constants = {
  RISK_LEVELS: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
  },
  USER_ROLES: {
    USER: 'user',
    DOCTOR: 'doctor',
    ADMIN: 'admin'
  },
  API_TIMEOUT: 30000,
  MAX_FILE_SIZE: 10 * 1024 * 1024 // 10MB
};

module.exports = constants;
