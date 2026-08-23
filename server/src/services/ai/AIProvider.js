const MockProvider = require("./MockProvider");
const GeminiProvider = require("./GeminiProvider");

class AIProvider {
  constructor() {
    const key = (
      process.env.GOOGLE_API_KEY ||
      process.env.GEMINI_API_KEY ||
      ""
    ).trim();
    const useGemini = Boolean(key) && key !== "your_gemini_api_key_here";

    this.provider = useGemini ? new GeminiProvider() : new MockProvider();
    this.fallbackProvider = new MockProvider();
    if (!useGemini) {
      console.log("Using MockProvider for AI features (no API key found).");
    } else {
      console.log(
        "Using GeminiProvider for AI features (free-tier-first strategy enabled).",
      );
    }
  }

  async extractHistory(transcript, currentHistory) {
    return this._runWithFallback("extractHistory", transcript, currentHistory);
  }

  async generateNextQuestion(currentHistory, language, missingFields) {
    return this._runWithFallback(
      "generateNextQuestion",
      currentHistory,
      language,
      missingFields,
    );
  }

  async extractDocument(textOrFile) {
    return this._runWithFallback("extractDocument", textOrFile);
  }

  async generateSummary(history, documents, redFlags, language) {
    return this._runWithFallback(
      "generateSummary",
      history,
      documents,
      redFlags,
      language,
    );
  }

  async transcribeAudio(audioBuffer, mimeType) {
    return this._runWithFallback("transcribeAudio", audioBuffer, mimeType);
  }

  async _runWithFallback(method, ...args) {
    try {
      return await this.provider[method](...args);
    } catch (error) {
      if (this.provider instanceof MockProvider) throw error;
      console.warn(
        `Gemini ${method} failed; using MockProvider fallback: ${error.message}`,
      );
      return this.fallbackProvider[method](...args);
    }
  }
}

module.exports = new AIProvider();
