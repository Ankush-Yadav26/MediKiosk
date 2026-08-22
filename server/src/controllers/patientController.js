const Patient = require('../models/Patient');

exports.createPatient = async (req, res, next) => {
  try {
    const { patientId, name, age, gender, email } = req.body;
    let patient = await Patient.findOne({ patientId });
    if (!patient) {
      patient = new Patient({ patientId, name, age, gender, email });
      await patient.save();
    }
    res.status(201).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
};

exports.getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ patientId: req.params.id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.status(200).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
};

exports.updatePatient = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'age', 'gender', 'address', 'contactNumber', 'abhaId', 'medicalHistory'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowedFields.includes(key)));
    const patient = await Patient.findOneAndUpdate({ patientId: req.params.id }, updates, { new: true, runValidators: true });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.status(200).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
};
