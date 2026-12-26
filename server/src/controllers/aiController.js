const aiProvider = require("../services/ai/AIProvider");
const HistorySession = require("../models/HistorySession");
const DocumentExtraction = require("../models/DocumentExtraction");
const Document = require("../models/Document");
const RedFlag = require("../models/RedFlag");
const ClinicalSummary = require("../models/ClinicalSummary");
const Patient = require("../models/Patient");
const redFlagEngine = require("../services/clinical/redFlagEngine");
const completenessEngine = require("../services/clinical/completenessEngine");

exports.extractHistory = async (req, res, next) => {
  try {
    const { transcript, currentHistory } = req.body;
    if (typeof transcript !== "string" || !transcript.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Transcript is required" });
    }
    const structuredData = await aiProvider.extractHistory(
      transcript,
      currentHistory,
    );

    // Calculate completeness after extraction so frontend can update progress
    const completeness = completenessEngine.calculate(structuredData);

    res
      .status(200)
      .json({
        success: true,
        data: { ...structuredData, _completeness: completeness },
      });
  } catch (err) {
    next(err);
  }
};

exports.nextQuestion = async (req, res, next) => {
  try {
    const { currentHistory, language, sessionId, askedQuestions } = req.body;

    let historySession = null;
    let resolvedAskedQuestions = Array.isArray(askedQuestions)
      ? askedQuestions
      : [];

    if (sessionId) {
      historySession = await HistorySession.findById(sessionId);
      if (historySession) {
        resolvedAskedQuestions = Array.isArray(historySession.askedQuestions)
          ? historySession.askedQuestions
          : [];
      }
    }

    const completeness = completenessEngine.calculate(currentHistory || {});
    const askedTargets = new Set(
      resolvedAskedQuestions
        .map((item) => String(item?.targetField || "").trim())
        .filter(Boolean),
    );

    const filteredMissing = (completeness.missingFields || []).filter(
      (field) => !askedTargets.has(field),
    );
    const diagnosticMissing = completenessEngine
      .getDiagnosticMissing(currentHistory || {}, completeness.missingFields.length)
      .filter((field) => !askedTargets.has(field));
    if (diagnosticMissing.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          done: true,
          completenessScore: completeness.score,
          missingFields: completeness.missingLabels.slice(0, 5),
          criticalMissing: completeness.criticalMissing,
          askedQuestions: resolvedAskedQuestions,
        },
      });
    }
    const priorityMissing = diagnosticMissing.slice(0, 3);

    const nextQ = await aiProvider.generateNextQuestion(
      currentHistory,
      language,
      priorityMissing,
      resolvedAskedQuestions,
      historySession?.lastQuestion || "",
    );

    res.status(200).json({
      success: true,
      data: {
        ...nextQ,
        completenessScore: completeness.score,
        missingFields: completeness.missingLabels.slice(0, 5),
        criticalMissing: completeness.criticalMissing,
        askedQuestions: resolvedAskedQuestions,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.generateSummary = async (req, res, next) => {
  try {
    const { patientId, language } = req.body;

    // Gather all data
    const historySession = await HistorySession.findOne({ patientId }).sort({
      createdAt: -1,
    });
    const patient = await Patient.findOne({ patientId });
    const docs = await Document.find({ patientId });
    const docIds = docs.map((d) => d._id.toString());
    const extractions = await DocumentExtraction.find({
      documentId: { $in: docIds },
    });

    // Enrich extractions with original document name for evidence linking
    const enrichedExtractions = extractions.map((ext) => {
      const doc = docs.find((d) => d._id.toString() === ext.documentId);
      return { ...ext._doc, fileName: doc?.fileName || "Unknown document" };
    });

    const history = {
      ...(patient?.medicalHistory || {}),
      ...(historySession?.clinicalHistory || {}),
    };

    // Calculate final completeness score
    const completeness = completenessEngine.calculate(history);

    // Evaluate Red Flags first
    const flags = redFlagEngine.evaluate(history, enrichedExtractions);
    for (let flag of flags) {
      const rf = new RedFlag({ patientId, ...flag });
      await rf.save();
    }

    const summary = await aiProvider.generateSummary(
      history,
      enrichedExtractions,
      flags,
      language,
    );

    const clinicalSummary = new ClinicalSummary({
      patientId,
      summary,
      completenessScore: completeness.score,
      missingFields: completeness.missingLabels,
    });
    await clinicalSummary.save();

    res.status(201).json({ success: true, data: clinicalSummary });
  } catch (err) {
    next(err);
  }
};

exports.transcribeAudio = async (req, res, next) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No audio file uploaded" });
    }
    if (
      !req.file.mimetype.startsWith("audio/") &&
      req.file.mimetype !== "application/octet-stream"
    ) {
      return res
        .status(415)
        .json({ success: false, message: "Only audio files are supported" });
    }
    const transcript = await aiProvider.transcribeAudio(
      req.file.buffer,
      req.file.mimetype || "audio/webm",
    );
    res.status(200).json({ success: true, data: { transcript } });
  } catch (err) {
    next(err);
  }
};
