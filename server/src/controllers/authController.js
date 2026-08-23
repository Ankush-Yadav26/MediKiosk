const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const Patient = require('../models/Patient');
const Document = require('../models/Document');
const DocumentExtraction = require('../models/DocumentExtraction');
const aiProvider = require('../services/ai/AIProvider');
const { signPatientToken, signDoctorToken } = require('../middleware/auth');

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => {
  const passwordHash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${passwordHash}`;
};

const matchesPassword = (password, storedHash) => {
  const [salt, hash] = storedHash.split(':');
  const derivedHash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derivedHash, 'hex'));
};

const createMediKioskId = () => `MK-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
const parseObject = (value, fallback = {}) => {
  if (!value) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, age, gender, address, contactNumber, abhaId, medicalHistory } = req.body;
    if (!name?.trim() || !email?.trim() || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Name, email, and an 8-character password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await Patient.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    let patientId;
    do {
      patientId = createMediKioskId();
    } while (await Patient.exists({ patientId }));

    const parsedMedicalHistory = parseObject(medicalHistory);
    const reportEvents = parseObject(req.body.reportEvents, []);
    if (!parsedMedicalHistory || !Array.isArray(reportEvents)) {
      return res.status(400).json({ success: false, message: 'Invalid medical history data. Please review the form and try again.' });
    }

    const patient = await Patient.create({
      patientId,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      age: age ? Number(age) : undefined,
      gender,
      address,
      contactNumber,
      abhaId,
      medicalHistory: parsedMedicalHistory
    });

    const reports = req.files || [];
    for (const [index, file] of reports.entries()) {
      const fileName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const filePath = path.join(__dirname, '../../uploads', fileName);
      fs.writeFileSync(filePath, file.buffer);
      const document = await Document.create({ patientId, fileName: file.originalname, fileType: file.mimetype, filePath, documentType: 'medical_report', healthEvent: reportEvents[index] || undefined });
      try {
        const extraction = await aiProvider.extractDocument({ buffer: file.buffer, mimeType: file.mimetype, fileName: file.originalname });
        document.documentType = extraction.documentType || 'medical_report';
        document.processingStatus = 'processed';
        await document.save();
        await DocumentExtraction.create({ documentId: document._id, ...extraction });
      } catch (error) {
        document.processingStatus = 'failed';
        await document.save();
        console.warn('Profile report OCR failed:', error.message);
      }
    }

    const token = signPatientToken(patient.patientId);
    res.status(201).json({ success: true, data: { patientId: patient.patientId, name: patient.name, email: patient.email, age: patient.age, gender: patient.gender, address: patient.address, contactNumber: patient.contactNumber, abhaId: patient.abhaId, medicalHistory: patient.medicalHistory, token } });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier?.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ success: false, message: 'MediKiosk ID or email and password are required' });
    }

    const value = identifier.trim();
    const patient = await Patient.findOne({
      $or: [{ patientId: value.toUpperCase() }, { email: value.toLowerCase() }]
    }).select('+passwordHash');

    if (!patient?.passwordHash || !matchesPassword(password, patient.passwordHash)) {
      return res.status(401).json({ success: false, message: 'Incorrect MediKiosk ID, email, or password' });
    }

    const token = signPatientToken(patient.patientId);
    res.status(200).json({ success: true, data: { patientId: patient.patientId, name: patient.name, email: patient.email, age: patient.age, gender: patient.gender, address: patient.address, contactNumber: patient.contactNumber, abhaId: patient.abhaId, medicalHistory: patient.medicalHistory, token } });
  } catch (err) {
    next(err);
  }
};

/**
 * Doctor login using env-configured credentials.
 * Returns a short-lived doctor JWT (8h).
 */
exports.doctorLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const doctorEmail = process.env.DOCTOR_EMAIL || 'doctor@medikiosk.demo';
    const doctorPassword = process.env.DOCTOR_PASSWORD || 'Doctor@1234';

    const emailMatch = email.trim().toLowerCase() === doctorEmail.toLowerCase();
    const passwordMatch = password === doctorPassword;

    if (!emailMatch || !passwordMatch) {
      return res.status(401).json({ success: false, message: 'Invalid doctor credentials.' });
    }

    const token = signDoctorToken(doctorEmail);
    res.status(200).json({
      success: true,
      data: { token, role: 'doctor', email: doctorEmail, name: process.env.DOCTOR_NAME || 'Dr. Demo' }
    });
  } catch (err) {
    next(err);
  }
};
