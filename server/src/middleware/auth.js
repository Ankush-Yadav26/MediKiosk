const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'mk-dev-secret-CHANGE-IN-PRODUCTION';

/**
 * Sign a patient JWT token (7 day expiry)
 */
const signPatientToken = (patientId) =>
  jwt.sign({ patientId, role: 'patient' }, JWT_SECRET, { expiresIn: '7d' });

/**
 * Sign a doctor JWT token (8 hour session)
 */
const signDoctorToken = (email) =>
  jwt.sign({ email, role: 'doctor' }, JWT_SECRET, { expiresIn: '8h' });

/**
 * Middleware: protect doctor-only routes.
 * Expects: Authorization: Bearer <doctor_token>
 */
const verifyDoctorToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Doctor authentication required. Please sign in to the doctor dashboard.',
    });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Doctor credentials required.',
      });
    }
    req.doctor = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid. Please sign in again.',
    });
  }
};

/**
 * Middleware: protect patient-owned routes.
 * Verifies the token and attaches req.patientId.
 * The controller should then verify patientId matches the resource.
 */
const verifyPatientToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Patient authentication required.',
    });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'patient') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    req.patientId = decoded.patientId;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Session expired. Please sign in again.',
    });
  }
};

module.exports = { signPatientToken, signDoctorToken, verifyDoctorToken, verifyPatientToken };
