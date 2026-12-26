const GroqProvider = require("./GroqProvider");

class AIProvider {
  constructor() {
    const groqKey = (process.env.GROQ_API_KEY || "").trim();
    if (!groqKey || groqKey === "your_groq_api_key_here") {
      throw new Error("A valid GROQ_API_KEY is required for AI features.");
    }
    this.provider = new GroqProvider();
    console.log("Using Groq for AI features.");
  }

  async extractHistory(transcript, currentHistory) {
    return this._run("extractHistory", transcript, currentHistory);
  }

  async generateNextQuestion(
    currentHistory,
    language,
    missingFields,
    askedQuestions,
    lastQuestion,
  ) {
    return this._run(
      "generateNextQuestion",
      currentHistory,
      language,
      missingFields,
      askedQuestions,
      lastQuestion,
    );
  }

  async extractDocument(textOrFile) {
    return this._run("extractDocument", textOrFile);
  }

  async generateSummary(history, documents, redFlags, language) {
    return this._run(
      "generateSummary",
      history,
      documents,
      redFlags,
      language,
    );
  }

  async transcribeAudio(audioBuffer, mimeType) {
    return this._run("transcribeAudio", audioBuffer, mimeType);
  }

  async _run(method, ...args) {
    return this.provider[method](...args);
  }
}

module.exports = new AIProvider();
