import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Volume2,
  Mic,
  Square,
  Check,
  CheckCircle2,
  Activity,
  HeartPulse,
  RotateCcw,
  FastForward,
  Gauge,
} from "lucide-react";
import { useConsultation } from "../context/ConsultationContext";
import api from "../services/api";

const quickSuggestionsByField = {
  allergies: [
    "No / None (कोई नहीं)",
    "Dust / Pollen",
    "Penicillin / Medicines",
    "Food Allergy",
  ],
  onset: ["Sudden (अचानक)", "Gradual (धीरे-धीरे)", "Since Waking Up"],
  duration: [
    "Less than 2 hours",
    "1 Day",
    "2-3 Days",
    "1 Week",
    "More than a month",
  ],
  severity: [
    "1 - Very Mild (बहुत हल्का)",
    "3 - Mild (हल्का)",
    "5 - Moderate (मध्यम)",
    "7 - Severe (तेज़)",
    "10 - Unbearable (असहनीय)",
  ],
  character: [
    "Sharp (तेज़)",
    "Dull Ache (हल्का दर्द)",
    "Burning (जलन)",
    "Throbbing (धड़कता हुआ)",
  ],
  location: [
    "Left Side (बायां हिस्सा)",
    "Right Side (दायां हिस्सा)",
    "Center (बीच में)",
    "Spreading (फैल रहा है)",
  ],
  pastMedicalHistory: [
    "Diabetes (शुगर)",
    "Hypertension (बीपी)",
    "Asthma (दमा)",
    "No Major History (कोई नहीं)",
  ],
  currentMedications: [
    "None (कोई नहीं)",
    "BP Medicine",
    "Diabetes Medicine",
    "Painkillers",
  ],
};

const MAX_QUESTIONS = 4;

const HistoryPage = () => {
  const navigate = useNavigate();
  const { session, setSession, language, t } = useConsultation();
  const [questionData, setQuestionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState("");
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [scaleValue, setScaleValue] = useState(5);

  // Completeness from backend
  const [completeness, setCompleteness] = useState({
    score: 0,
    missingFields: [],
    criticalMissing: [],
  });

  const isHindi = language === "Hindi";

  // Guard: if no session, redirect back
  useEffect(() => {
    if (!session?._id) {
      navigate("/complaint");
      return;
    }
    fetchNextQuestion();
  }, [session?._id, language]);

  const fetchNextQuestion = async () => {
    if (!session?._id) return;
    setLoading(true);
    setAnswer("");
    setSelectedOptions([]);
    setScaleValue(5);
    try {
      const historyRes = await api.get(`/history/${session._id}`);
      const currentHistory = historyRes.data.data.clinicalHistory;
      const askedQuestions = historyRes.data.data.askedQuestions || [];

      const qRes = await api.post("/ai/next-question", {
        sessionId: session._id,
        currentHistory,
        language,
        askedQuestions,
      });
      if (qRes.data.data.done) {
        navigate("/documents");
        return;
      }
      setQuestionData(qRes.data.data);

      setCompleteness({
        score: qRes.data.data.completenessScore ?? 0,
        missingFields: qRes.data.data.missingFields ?? [],
        criticalMissing: qRes.data.data.criticalMissing ?? [],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (ans) => {
    const finalAnswer = Array.isArray(ans)
      ? ans.join(", ")
      : typeof ans === "number"
        ? ans.toString()
        : ans || answer;
    if (
      !finalAnswer.toString().trim() &&
      questionData?.type !== "options" &&
      questionData?.type !== "multi_options" &&
      questionData?.type !== "multi_select" &&
      questionData?.type !== "scale"
    )
      return;

    setLoading(true);
    try {
      const historyRes = await api.get(`/history/${session._id}`);
      const currentHistory = historyRes.data.data.clinicalHistory;
      const askedQuestions = historyRes.data.data.askedQuestions || [];

      const transcriptContext = `Question: ${questionData?.question}\nAnswer: ${finalAnswer}`;

      const extractRes = await api.post("/ai/extract-history", {
        transcript: transcriptContext,
        currentHistory,
      });

      const updatedHistory = extractRes.data.data;
      const newScore =
        updatedHistory._completeness?.score ?? completeness.score;
      const newMissing =
        updatedHistory._completeness?.missingLabels ??
        completeness.missingFields;

      // Strip internal completeness key before saving
      const { _completeness, ...historyToSave } = updatedHistory;

      const nextAskedQuestions = [
        ...askedQuestions,
        {
          question: questionData?.question || "",
          targetField: questionData?.targetField || "",
          askedAt: new Date().toISOString(),
        },
      ].filter((item) => item.question || item.targetField);

      await api.post("/history/update", {
        sessionId: session._id,
        clinicalHistory: historyToSave,
        askedQuestions: nextAskedQuestions,
        lastQuestion: questionData?.question || "",
      });

      if (setSession) {
        setSession({
          ...session,
          askedQuestions: nextAskedQuestions,
          lastQuestion: questionData?.question || "",
        });
      }

      setCompleteness({
        score: newScore,
        missingFields: newMissing,
        criticalMissing: [],
      });

      // Check if max 4 questions reached or score >= 80%
      const reachedMax = questionNumber >= MAX_QUESTIONS;
      const isDone =
        reachedMax ||
        (finalAnswer.toString().toLowerCase() === "no" &&
          questionData?.question?.toLowerCase().includes("anything else")) ||
        newScore >= 80;

      if (isDone) {
        navigate("/documents");
      } else {
        setQuestionNumber((prev) => prev + 1);
        fetchNextQuestion();
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // Text-to-speech for accessibility (Read question aloud)
  const handleReadQuestion = () => {
    if (!window.speechSynthesis || !questionData?.question) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(questionData.question);
    utterance.lang = isHindi ? "hi-IN" : "en-US";
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const targetField = questionData?.targetField || "";
  const quickSuggestions = quickSuggestionsByField[targetField] || [];

  return (
    <>
      {/* ─── Ambient Full-Screen Hospital Background ──────────────── */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('/hospital_bg_ambient.jpg')`,
          opacity: 0.25,
        }}
      />
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-blue-50/50 via-white/40 to-indigo-50/30 backdrop-blur-[0.5px]" />

      <div className="relative z-10 max-w-3xl mx-auto py-2 md:py-6 animate-fade-in-up">
        {/* ─── Top Navigation Bar ──────────────────────────────────── */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/complaint")}
            className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />{" "}
            {isHindi ? "लक्षण पृष्ठ पर वापस" : "Back to Complaint"}
          </button>

          {/* Quick Skip to Documents Option */}
          <button
            onClick={() => navigate("/documents")}
            className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <span>{isHindi ? "दस्तावेज़ जोड़ें" : "Skip to Records"}</span>
            <FastForward size={14} />
          </button>
        </div>

        {/* ─── Completeness Progress Card ───────────────────────────── */}
        <div className="bg-white/92 backdrop-blur-xl border border-white/90 rounded-3xl p-5 md:p-6 mb-6 shadow-xl shadow-blue-950/5">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
                <Activity size={15} />
              </div>
              <div>
                <span className="text-xs font-black tracking-wider uppercase text-slate-900 block">
                  {isHindi
                    ? "क्लिनिकल इतिहास पूर्णता"
                    : "Clinical History Completeness"}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  {isHindi
                    ? `प्रश्न ${questionNumber} / ${MAX_QUESTIONS}`
                    : `Question ${questionNumber} of ${MAX_QUESTIONS} (Max 4)`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-black px-3.5 py-1 rounded-full text-blue-700 bg-blue-50 border border-blue-200 tracking-wider">
                {completeness.score}% {isHindi ? "पूर्ण" : "Complete"}
              </span>
            </div>
          </div>

          {/* Animated 4-Step Segmented Bar */}
          <div className="grid grid-cols-4 gap-2 mb-2">
            {[1, 2, 3, 4].map((step) => {
              const isFilled = step <= questionNumber;
              const isCurrent = step === questionNumber;
              return (
                <div
                  key={step}
                  className={`h-2 rounded-full transition-all duration-500 ${
                    isFilled
                      ? "bg-blue-600 shadow-sm shadow-blue-600/30"
                      : "bg-slate-200"
                  } ${isCurrent ? "ring-2 ring-blue-300 animate-pulse" : ""}`}
                />
              );
            })}
          </div>

          {/* Missing Fields Interactive Chips */}
          {completeness.missingFields?.length > 0 &&
            completeness.score < 80 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 font-semibold">
                <span className="opacity-80">
                  {isHindi ? "बाकी विवरण:" : "Still needed:"}
                </span>
                {completeness.missingFields.slice(0, 3).map((f, i) => (
                  <span
                    key={i}
                    className="bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-full text-slate-700"
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}
        </div>

        {/* ─── Main Question Intake Card ────────────────────────────── */}
        {loading ? (
          <div className="bg-white/92 backdrop-blur-xl border border-white/90 rounded-[2.5rem] p-12 text-center shadow-xl shadow-blue-950/5 flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
            <h3 className="font-black text-base text-slate-900 uppercase tracking-wide">
              {t("analyzingHistory")}
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {isHindi
                ? "AI क्लिनिकल प्रश्न तैयार कर रहा है..."
                : "AI is structuring next clinical question..."}
            </p>
          </div>
        ) : (
          <div className="bg-white/92 backdrop-blur-xl border border-white/90 rounded-[2.5rem] p-6 md:p-10 shadow-xl shadow-blue-950/5 space-y-6 mb-8 relative">
            {/* Question Tag & Audio Readout */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200/80 text-blue-700 px-3.5 py-1 rounded-full text-xs font-black tracking-wider uppercase">
                <Sparkles size={13} className="text-blue-600" />
                {isHindi
                  ? `AI प्रश्न ${questionNumber} / ${MAX_QUESTIONS}`
                  : `AI Adaptive Question (${questionNumber}/${MAX_QUESTIONS})`}
              </span>

              <button
                onClick={handleReadQuestion}
                className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1 rounded-full border transition-all cursor-pointer shadow-sm ${
                  isSpeaking
                    ? "bg-blue-600 text-white border-blue-600 animate-pulse"
                    : "border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-600 bg-white"
                }`}
                title="Listen to question"
              >
                <Volume2 size={14} />
                <span>
                  {isSpeaking
                    ? isHindi
                      ? "रोकें"
                      : "Stop"
                    : isHindi
                      ? "सुनें"
                      : "Listen"}
                </span>
              </button>
            </div>

            {/* Question Text */}
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              {questionData?.question}
            </h2>

            {/* ── Mode 1: Options (Single-Select Grid) ── */}
            {questionData?.type === "options" &&
              questionData?.options?.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-3 pt-2">
                  {questionData.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(opt)}
                      className="py-4 px-5 bg-white hover:bg-blue-600 hover:text-white border-2 border-slate-200 hover:border-blue-600 rounded-2xl text-xs md:text-sm font-bold tracking-wide uppercase transition-all shadow-sm flex items-center justify-between text-left group cursor-pointer"
                    >
                      <span>{opt}</span>
                      <ArrowRight
                        size={16}
                        className="text-blue-600 group-hover:text-white shrink-0 group-hover:translate-x-0.5 transition-transform"
                      />
                    </button>
                  ))}
                </div>
              )}

            {/* ── Mode 2: Multi-Select Chips ── */}
            {(questionData?.type === "multi_options" ||
              questionData?.type === "multi_select") &&
              questionData?.options?.length > 0 && (
                <div className="space-y-4 pt-2">
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {questionData.options.map((opt) => {
                      const isSelected = selectedOptions.includes(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => {
                            setSelectedOptions((prev) =>
                              prev.includes(opt)
                                ? prev.filter((i) => i !== opt)
                                : [...prev, opt],
                            );
                          }}
                          className={`py-3.5 px-4 rounded-2xl border-2 text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/25"
                              : "bg-white text-slate-700 border-slate-200 hover:border-blue-400"
                          }`}
                        >
                          <span>{opt}</span>
                          {isSelected && (
                            <Check size={16} className="text-white" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handleAnswer(selectedOptions)}
                    disabled={selectedOptions.length === 0}
                    className="btn-shimmer w-full bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white font-bold py-3.5 rounded-full text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
                  >
                    {isHindi ? "चयन सबमिट करें" : "Confirm Selected Options"}
                  </button>
                </div>
              )}

            {/* ── Mode 3: Scale Rating (1 to 10 Interactive Grid & Slider) ── */}
            {questionData?.type === "scale" && (
              <div className="space-y-6 pt-2">
                {/* 1 to 10 Direct Tap Buttons */}
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                    const isSelected = scaleValue === num;
                    const bgClass =
                      num <= 3
                        ? isSelected
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/30"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:border-emerald-500 hover:bg-emerald-100"
                        : num <= 6
                          ? isSelected
                            ? "bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/30"
                            : "bg-amber-50 text-amber-700 border-amber-200 hover:border-amber-500 hover:bg-amber-100"
                          : isSelected
                            ? "bg-red-600 text-white border-red-600 shadow-md shadow-red-600/30"
                            : "bg-red-50 text-red-700 border-red-200 hover:border-red-500 hover:bg-red-100";

                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setScaleValue(num);
                          handleAnswer(`${num} / 10`);
                        }}
                        className={`h-14 rounded-2xl border-2 font-black text-base flex flex-col items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 ${bgClass}`}
                      >
                        <span>{num}</span>
                        <span className="text-[9px] font-semibold opacity-75">
                          {num <= 3 ? "Mild" : num <= 6 ? "Mod" : "Sev"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Scale description bar */}
                <div className="flex justify-between items-center text-xs font-bold text-slate-400 px-1 uppercase tracking-wider">
                  <span className="text-emerald-600">
                    1 = Very Mild (हल्का)
                  </span>
                  <span className="text-amber-600">5 = Moderate (मध्यम)</span>
                  <span className="text-red-600">10 = Extreme (गंभीर)</span>
                </div>

                {/* Quick Severity Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {[
                    {
                      label: "Mild (1-3)",
                      val: "2 (Mild)",
                      color:
                        "text-emerald-700 bg-emerald-50 border-emerald-200 hover:border-emerald-500",
                    },
                    {
                      label: "Moderate (4-6)",
                      val: "5 (Moderate)",
                      color:
                        "text-amber-700 bg-amber-50 border-amber-200 hover:border-amber-500",
                    },
                    {
                      label: "Severe (7-8)",
                      val: "7 (Severe)",
                      color:
                        "text-orange-700 bg-orange-50 border-orange-200 hover:border-orange-500",
                    },
                    {
                      label: "Critical (9-10)",
                      val: "9 (Critical)",
                      color:
                        "text-red-700 bg-red-50 border-red-200 hover:border-red-500",
                    },
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleAnswer(chip.val)}
                      className={`p-3 rounded-xl border font-bold text-xs transition-all text-center cursor-pointer shadow-sm ${chip.color}`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Mode 4: Text / Voice OR Fallback (Always rendered if not options/scale) ── */}
            {(questionData?.type === "text" ||
              questionData?.type === "voice" ||
              (questionData?.type !== "options" &&
                questionData?.type !== "multi_options" &&
                questionData?.type !== "multi_select" &&
                questionData?.type !== "scale")) && (
              <div className="space-y-4 pt-2">
                {/* Quick Suggestion Chips */}
                {quickSuggestions.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      {isHindi
                        ? "त्वरित विकल्प (टैप करें):"
                        : "Quick options (Tap to answer):"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {quickSuggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => handleAnswer(sug)}
                          className="bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-400 text-slate-700 hover:text-blue-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Free Text Input with Submit */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAnswer(answer)}
                    placeholder={
                      isHindi
                        ? "अपना उत्तर यहां लिखें..."
                        : "Type your answer here (e.g. 3 days, mild pain)..."
                    }
                    className="flex-1 border-2 border-slate-200 bg-slate-50/60 rounded-2xl px-4 py-3.5 text-sm font-medium text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleAnswer(answer)}
                    disabled={!answer.trim()}
                    className="btn-shimmer bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white px-6 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-blue-600/25 flex items-center justify-center gap-1.5"
                  >
                    <span>{isHindi ? "भेजें" : "Submit"}</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default HistoryPage;
