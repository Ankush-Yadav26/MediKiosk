const Consent = require('../models/Consent');

exports.recordConsent = async (req, res, next) => {
  try {
    const { patientId, status } = req.body;
    const consent = new Consent({ patientId, status });
    await consent.save();
    res.status(201).json({ success: true, data: consent });
  } catch (err) {
    next(err);
  }
};
