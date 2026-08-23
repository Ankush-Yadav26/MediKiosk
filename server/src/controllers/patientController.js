const Patient = require('../models/Patient');
const { signPatientToken } = require('../middleware/auth');

exports.createPatient = async (req, res, next) => {
  try {
    const { patientId, name, age, gender, email } = req.body;
    let patient = await Patient.findOne({ patientId });
    if (!patient) {
      patient = new Patient({ patientId, name, age, gender, email });
      await patient.save();
    }
    const token = signPatientToken(patient.patientId);
    res.status(201).json({ success: true, data: { ...patient._doc, token } });
  } catch (err) {
    next(err);
  }
};

exports.getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ patientId: req.params.id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    // Ownership check: if token is present (via verifyPatientToken middleware), enforce it
    if (req.patientId && req.patientId !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Access denied. You can only view your own profile.' });
    }
    res.status(200).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
};

exports.updatePatient = async (req, res, next) => {
  try {
    // Ownership check
    if (req.patientId && req.patientId !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Access denied. You can only update your own profile.' });
    }
    const allowedFields = ['name', 'age', 'gender', 'address', 'contactNumber', 'abhaId', 'medicalHistory'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowedFields.includes(key)));
    const patient = await Patient.findOneAndUpdate({ patientId: req.params.id }, updates, { new: true, runValidators: true });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.status(200).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
};
