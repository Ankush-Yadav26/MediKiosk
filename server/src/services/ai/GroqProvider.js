const OpenAI = require("openai");
const { toFile } = require("openai/uploads");

class GroqProvider {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.GROQ_API_KEY.trim(),
      baseURL: "https://api.groq.com/openai/v1",
    });
    this.model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
    this.documentModel = process.env.GROQ_DOCUMENT_MODEL || "qwen/qwen3.8-27b";
    this.transcriptionModel =
      process.env.GROQ_TRANSCRIPTION_MODEL || "whisper-large-v3-turbo";
  }

  async _json(system, prompt) {
    const response = await this.client.responses.create({
      model: this.model,
      input: [
        { role: "system", content: [{ type: "input_text", text: system }] },
        { role: "user", content: [{ type: "input_text", text: prompt }] },
      ],
      text: { format: { type: "json_object" } },
    });
    const content = response.output_text?.trim();
    if (!content) throw new Error("Groq returned an empty response.");
    return JSON.parse(content);
  }

  async extractHistory(transcript, currentHistory = {}) {
    return this._json(
      "You are a clinical intake assistant. Return valid JSON only. Merge only facts explicitly present in the patient's latest statement. Preserve existing values and never invent diagnoses or symptoms.",
      `Current history: ${JSON.stringify(currentHistory)}\nLatest patient statement: ${String(transcript || "").slice(0, 1500)}\nReturn only these fields when supported: chiefComplaint, duration, onset, location, character, severity, associatedSymptoms, aggravatingFactors, relievingFactors, pastMedicalHistory, currentMedications, allergies, familyHistory.`,
    );
  }

  async generateNextQuestion(
    currentHistory = {},
    language = "English",
    missingFields = [],
    askedQuestions = [],
    lastQuestion = "",
  ) {
    const askedTargets = askedQuestions
      .map((item) => item?.targetField)
      .filter(Boolean);
    return this._json(
      "You generate one short, clinically useful intake question. Return valid JSON only. Do not repeat a target field or wording that was already asked. Ask only about the highest-priority missing field. Do not diagnose.",
      `Language: ${language === "Hindi" ? "Hindi" : "English"}\nCurrent history: ${JSON.stringify(currentHistory)}\nMissing priority fields: ${JSON.stringify(missingFields)}\nAlready asked target fields: ${JSON.stringify(askedTargets)}\nAlready asked questions: ${JSON.stringify(askedQuestions.map((item) => item?.question).filter(Boolean))}\nLast question: ${lastQuestion}\nReturn exactly {"question":"...","type":"options|scale|multi_options|text","options":[],"targetField":"..."}. Use options for choices, scale for severity, and multi_options for multiple symptoms.`,
    );
  }

  async extractDocument(textOrFile) {
    const prompt = "Extract only useful medical entities from this report. Return JSON with documentType, diagnoses, medications, labResults, procedures, confidence. Do not invent missing findings.";
    if (textOrFile?.buffer) {
      const response = await this.client.responses.create({
        model: this.documentModel,
        input: [
          { role: "system", content: [{ type: "input_text", text: prompt }] },
          {
            role: "user",
            content: [
              { type: "input_text", text: "Extract the report details." },
              {
                type: "input_image",
                image_url: `data:${textOrFile.mimeType};base64,${textOrFile.buffer.toString("base64")}`,
              },
            ],
          },
        ],
        text: { format: { type: "json_object" } },
      });
      return JSON.parse(response.output_text);
    }
    return this._json(prompt, String(textOrFile || "").slice(0, 5000));
  }

  async generateSummary(history, documents, redFlags, language = "English") {
    return this._json(
      "Create a concise evidence-linked clinical summary. Return valid JSON only. Use only supplied facts and never diagnose. Every field must be {value, source}.",
      `Language: ${language}\nHistory: ${JSON.stringify(history)}\nDocuments: ${JSON.stringify(documents)}\nRed flags: ${JSON.stringify(redFlags)}\nReturn keys: chiefComplaint, historyOfPresentIllness, pastMedicalHistory, currentMedications, allergies, familyHistory, previousInvestigations, potentialRedFlags.`,
    );
  }

  async transcribeAudio(audioBuffer, mimeType = "audio/webm") {
    const file = await toFile(
      audioBuffer,
      `recording.${mimeType.includes("mp4") ? "mp4" : "webm"}`,
      { type: mimeType.split(";")[0] },
    );
    const result = await this.client.audio.transcriptions.create({
      file,
      model: this.transcriptionModel,
      response_format: "text",
    });
    const transcript =
      typeof result === "string" ? result.trim() : result.text?.trim();
    if (!transcript) {
      throw new Error("Groq returned an empty transcription.");
    }
    return transcript;
  }
}

module.exports = GroqProvider;
