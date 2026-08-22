const { GoogleGenAI } = require('@google/genai');

class GeminiProvider {
  constructor() {
    this.apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
    this.ai = new GoogleGenAI({ apiKey: this.apiKey });
    this.modelsToTry = ['gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3.6-flash'];
  }

  async _generateContentWithFallback(params) {
    let lastError = null;
    for (const modelName of this.modelsToTry) {
      try {
        const response = await this.ai.models.generateContent({
          ...params,
          model: modelName
        });
        return response;
      } catch (err) {
        console.warn(`Model ${modelName} call failed, trying next model:`, err.message);
        lastError = err;
      }
    }
    throw lastError;
  }

  _parseJson(response) {
    const text = response.text?.trim();
    if (!text) throw new Error('AI returned an empty response.');
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch (error) {
      throw new Error(`AI returned invalid JSON: ${error.message}`);
    }
  }

  async extractHistory(transcript, currentHistory) {
    const prompt = `
      You are a clinical history extractor. 
      Current history: ${JSON.stringify(currentHistory)}
      Patient said: "${transcript}"
      Update the current history with new facts. Do not invent. Output JSON only.
      Format: { "chiefComplaint": "", "duration": "", "associatedSymptoms": [], ... }
    `;
    const response = await this._generateContentWithFallback({
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    return this._parseJson(response);
  }

  async generateNextQuestion(currentHistory, language = 'English') {
    const prompt = `
      You are an adaptive clinical question generator.
      Current history: ${JSON.stringify(currentHistory)}
      Ask the question and options in ${language === 'Hindi' ? 'Hindi (Devanagari)' : 'English'}.
      Based on this, what is the SINGLE next most important clinical question to ask?
      If several symptoms or answers can apply, use type "multi_options". The user must be able to select more than one option.
      Output JSON only:
      {
        "question": "The question text",
        "type": "text" | "options" | "scale",
        "options": ["opt1", "opt2"]
      }
    `;
    const response = await this._generateContentWithFallback({
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    return this._parseJson(response);
  }

  async extractDocument(textOrFile) {
    const isFile = textOrFile && textOrFile.buffer;
    const prompt = `
      Extract medical entities from this medical report. Do not invent values.
      Output JSON only: { documentType, diagnoses: [], medications: [{name, dose, frequency}], labResults: [{test, value, unit, referenceRange}], procedures: [], confidence: {} }
    `;
    const response = await this._generateContentWithFallback({
      contents: isFile ? [prompt, { inlineData: { mimeType: textOrFile.mimeType, data: textOrFile.buffer.toString('base64') } }] : `${prompt}\nReport text: ${String(textOrFile).substring(0, 2000)}`,
      config: { responseMimeType: 'application/json' }
    });
    return this._parseJson(response);
  }

  async generateSummary(history, documents, redFlags, language = 'English') {
    const prompt = `
      Generate a clinical summary draft. 
      History: ${JSON.stringify(history)}
      Documents: ${JSON.stringify(documents)}
      Red Flags: ${JSON.stringify(redFlags)}
      Write the summary values in ${language === 'Hindi' ? 'Hindi (Devanagari)' : 'English'}.
      Output JSON only with keys: chiefComplaint, historyOfPresentIllness, pastMedicalHistory, medications, previousInvestigations, potentialRedFlags.
    `;
    const response = await this._generateContentWithFallback({
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    return this._parseJson(response);
  }

  async transcribeAudio(audioBuffer, mimeType) {
    const cleanMimeType = (mimeType || 'audio/webm').split(';')[0];
    const base64Audio = audioBuffer.toString('base64');
    const response = await this._generateContentWithFallback({
      contents: [
        "Listen to this patient audio recording and transcribe the patient's spoken medical symptoms accurately. Return ONLY the transcribed text string.",
        {
          inlineData: {
            mimeType: cleanMimeType,
            data: base64Audio
          }
        }
      ]
    });
    const transcript = response.text?.trim();
    if (!transcript) {
      throw new Error('AI returned an empty transcription.');
    }
    return transcript;
  }
}

module.exports = GeminiProvider;
