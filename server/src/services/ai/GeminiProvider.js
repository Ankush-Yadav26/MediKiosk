const { GoogleGenAI } = require("@google/genai");

class GeminiProvider {
  constructor() {
    this.apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
    this.ai = this.apiKey ? new GoogleGenAI({ apiKey: this.apiKey }) : null;
    this.modelsToTry = [
      "gemini-3.5-flash",
      "gemini-3.6-flash",
      "gemini-3.7-flash",
    ];
  }

  _getJsonConfig(maxOutputTokens = 300, temperature = 0.2) {
    return {
      temperature,
      topP: 0.8,
      topK: 20,
      maxOutputTokens,
      responseMimeType: "application/json",
      systemInstruction: [
        "You are a compact clinical intake assistant for a hackathon MVP.",
        "Return valid JSON only, with no markdown fences or extra commentary.",
        "Never invent symptoms, medications, diagnoses, or values not present in the input.",
        "Keep responses compact, medically conservative, and easy for low-literacy users.",
        "When unsure, use brief phrases like 'requires verification' or 'not reported'.",
      ].join(" "),
    };
  }

  _getTextConfig(maxOutputTokens = 300, temperature = 0.2) {
    return {
      temperature,
      topP: 0.8,
      topK: 20,
      maxOutputTokens,
      systemInstruction:
        "You are a clinical transcription assistant. Transcribe only the patient's spoken words accurately. Return plain text only, with no JSON, markdown, labels, or commentary.",
    };
  }

  async _generateContentWithFallback(params, fallbackMaxTokens = 300) {
    let lastError = null;
    for (const modelName of this.modelsToTry) {
      try {
        const response = await this.ai.models.generateContent({
          ...params,
          model: modelName,
          config: {
            ...(params.config || {}),
            maxOutputTokens:
              params.config?.maxOutputTokens || fallbackMaxTokens,
          },
        });
        return response;
      } catch (err) {
        console.warn(
          `Model ${modelName} call failed, trying next model:`,
          err.message,
        );
        lastError = err;
        if (err.message?.includes('429') || err.status === 429) break;
      }
    }
    throw lastError;
  }

  _parseJson(response) {
    const text = response.text?.trim();
    if (!text) throw new Error("AI returned an empty response.");
    const cleaned = text
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch (error) {
      const start = cleaned.search(/[\[{]/);
      if (start >= 0) {
        const candidates = [cleaned.slice(start)];
        const objectEnd = cleaned.lastIndexOf("}");
        const arrayEnd = cleaned.lastIndexOf("]");
        if (objectEnd >= start) candidates.push(cleaned.slice(start, objectEnd + 1));
        if (arrayEnd >= start) candidates.push(cleaned.slice(start, arrayEnd + 1));
        for (const candidate of candidates) {
          try {
            return JSON.parse(candidate.trim());
          } catch {
            // Try the next possible JSON boundary.
          }
        }
      }
      throw new Error(`AI returned invalid JSON: ${error.message}`);
    }
  }

  _fallbackQuestion(field, language) {
    const hindi = language === "Hindi";
    const questions = {
      duration: hindi ? "यह समस्या कितने समय से हो रही है?" : "How long have you had these symptoms?",
      severity: hindi ? "तकलीफ 1 से 10 में कितनी तेज है?" : "How severe are your symptoms on a scale of 1 to 10?",
      onset: hindi ? "लक्षण अचानक शुरू हुए या धीरे-धीरे?" : "Did the symptoms start suddenly or gradually?",
      location: hindi ? "लक्षण शरीर में कहां महसूस हो रहे हैं?" : "Where exactly do you feel the symptom?",
      character: hindi ? "यह लक्षण कैसा महसूस होता है?" : "How would you describe the symptom?",
      associatedSymptoms: hindi ? "क्या कोई अन्य लक्षण भी हैं?" : "Are there any other symptoms?",
    };
    return questions[field] || (hindi ? "लक्षण के बारे में सबसे महत्वपूर्ण जानकारी क्या है?" : "What is the most important detail about your symptoms?");
  }

  async extractHistory(transcript, currentHistory) {
    const prompt = [
      "Merge the patient’s latest statement into the current clinical history.",
      `Current history: ${JSON.stringify(currentHistory || {})}`,
      `New spoken text: "${String(transcript || "")
        .replace(/\s+/g, " ")
        .slice(0, 1200)}"`,
      "Rules: merge only supported facts; preserve prior values; do not invent; do not add diagnoses.",
      "Return JSON with only clinically relevant fields: chiefComplaint, duration, onset, location, character, severity, associatedSymptoms, aggravatingFactors, relievingFactors, pastMedicalHistory, currentMedications, allergies, familyHistory.",
    ].join("\n");

    const response = await this._generateContentWithFallback({
      contents: prompt,
      config: this._getJsonConfig(320),
    });
    return this._parseJson(response);
  }

  async generateNextQuestion(
    currentHistory,
    language = "English",
    missingFields = [],
    askedQuestions = [],
    lastQuestion = "",
  ) {
    const langStr = language === "Hindi" ? "Hindi" : "English";
    const askedTargets = new Set(
      (askedQuestions || [])
        .map((item) => String(item?.targetField || "").trim())
        .filter(Boolean),
    );
    const remainingTargets = (missingFields || []).filter(
      (field) => !askedTargets.has(field),
    );
    const priority =
      remainingTargets.length > 0
        ? remainingTargets.join(", ")
        : (missingFields || []).slice(0, 3).join(", ") ||
          "the most important missing clinical fact";
    const previousQuestions = (askedQuestions || [])
      .map((item) => (item?.question || "").trim())
      .filter(Boolean)
      .slice(-6);

    const questionPrompt = [
      "Ask exactly one next clinical question.",
      "Never repeat a target field or a near-identical question already asked.",
      `Previous questions: ${JSON.stringify(previousQuestions)}`,
      `Last asked question: ${lastQuestion || "none"}`,
      `Current history: ${JSON.stringify(currentHistory || {})}`,
      `Priority targets: ${priority}`,
      `Language: ${langStr}`,
      "Rules: choose the highest-value missing field only; keep wording short and easy to understand; prefer options or scale when relevant; avoid already-known facts; use at most 4 options; if the top target is already exhausted, pivot to the next remaining unanswered field.",
      "Output JSON only with keys: question, type, options, targetField.",
      "Allowed type values: text, options, scale, multi_options.",
    ].join("\n");

    const response = await this._generateContentWithFallback({
      contents: questionPrompt,
      config: this._getJsonConfig(180),
    });

    const parsed = this._parseJson(response);
    const normalizedSeen = new Set(
      previousQuestions.map((q) =>
        q
          .toLowerCase()
          .replace(/[^a-z0-9\u0900-\u097F]+/g, " ")
          .trim(),
      ),
    );
    const normalizedQuestion = String(parsed.question || "")
      .toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097F]+/g, " ")
      .trim();

    if (parsed.targetField && askedTargets.has(parsed.targetField)) {
      parsed.targetField = remainingTargets[0] || parsed.targetField;
      parsed.question = this._fallbackQuestion(parsed.targetField, language);
    }

    if (normalizedQuestion && normalizedSeen.has(normalizedQuestion)) {
      parsed.question = this._fallbackQuestion(parsed.targetField || remainingTargets[0], language);
    }

    if (!parsed.targetField && remainingTargets[0]) {
      parsed.targetField = remainingTargets[0];
    }

    return parsed;
  }

  async extractDocument(textOrFile) {
    const isFile = textOrFile && textOrFile.buffer;
    const prompt = [
      "Extract only useful medical entities from the provided report.",
      "Return compact JSON only.",
      "Schema: { documentType, diagnoses, medications, labResults, procedures, confidence }",
      "Keep values brief; do not invent missing findings.",
    ].join("\n");

    const response = await this._generateContentWithFallback({
      contents: isFile
        ? [
            prompt,
            {
              inlineData: {
                mimeType: textOrFile.mimeType,
                data: textOrFile.buffer.toString("base64"),
              },
            },
          ]
        : `${prompt}\nReport text: ${String(textOrFile).slice(0, 2000)}`,
      config: this._getJsonConfig(280),
    });
    return this._parseJson(response);
  }

  async generateSummary(history, documents, redFlags, language = "English") {
    const langStr = language === "Hindi" ? "Hindi" : "English";
    const prompt = [
      "Create a concise evidence-linked summary draft for a clinician.",
      `Language: ${langStr}`,
      `Clinical history: ${JSON.stringify(history || {})}`,
      `Documents: ${JSON.stringify(documents || [])}`,
      `Red flags: ${JSON.stringify(redFlags || [])}`,
      "Rules: use only input facts; no invented diagnoses; every field must be { value, source }; if unknown, set value to 'Not reported' and source to 'Not reported'.",
      "Return JSON only with these keys: chiefComplaint, historyOfPresentIllness, pastMedicalHistory, currentMedications, allergies, familyHistory, previousInvestigations, potentialRedFlags.",
    ].join("\n");

    const response = await this._generateContentWithFallback({
      contents: prompt,
      config: this._getJsonConfig(500),
    });
    return this._parseJson(response);
  }

  async transcribeAudio(audioBuffer, mimeType) {
    const cleanMimeType = (mimeType || "audio/webm").split(";")[0];
    const base64Audio = audioBuffer.toString("base64");
    const response = await this._generateContentWithFallback(
      {
        contents: [
          "Transcribe only the patient’s spoken symptoms accurately. Return plain text only.",
          {
            inlineData: {
              mimeType: cleanMimeType,
              data: base64Audio,
            },
          },
        ],
        config: this._getTextConfig(180),
      },
      180,
    );

    const transcript = response.text?.trim();
    if (!transcript) {
      throw new Error("AI returned an empty transcription.");
    }
    return transcript;
  }
}

module.exports = GeminiProvider;
