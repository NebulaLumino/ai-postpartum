"use client";
import { useState } from "react";

export default function PostpartumPage() {
  const [stage, setStage] = useState("");
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<"checkin" | "resources" | "selfcare" | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const QUESTIONS = [
    { id: "mood", q: "How would you describe your mood today?", options: ["Happy", "Neutral", "Anxious", "Sad", "Overwhelmed"] },
    { id: "sleep", q: "How is your sleep?", options: ["Good", "Interrupted", "Very poor", "Can't sleep even when baby sleeps"] },
    { id: "bonding", q: "How connected do you feel to your baby?", options: ["Strong bond", "Some connection", "Struggling to bond", "Feeling numb/disconnected"] },
    { id: "support", q: "How supported do you feel right now?", options: ["Well supported", "Somewhat supported", "Lonely/isolated", "Overwhelmed by others"] },
    { id: "intrusive", q: "Are you having intrusive/scary thoughts?", options: ["No", "Sometimes", "Frequently", "I'm scared to answer"] },
  ];

  const callGenerate = async (action: string) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, responses, stage }),
      });
      const data = await res.json();
      setResult(data.result || data.error);
    } catch {
      setResult("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">🌸</div>
          <h1 className="text-3xl font-bold text-white mb-2">Postpartum Mental Health Check-In</h1>
          <p className="text-gray-400">A gentle daily check-in for new parents</p>
        </div>

        {/* Disclaimer */}
        <div className="bg-pink-900/30 border border-pink-700/50 rounded-xl p-4 mb-6">
          <p className="text-pink-200 text-sm">
            <strong>Note:</strong> This is not a clinical screening tool. If you are in crisis, please contact Postpartum Support International: <strong>1-800-944-4773</strong> or call 911.
          </p>
        </div>

        {/* Stage */}
        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-5 mb-6">
          <label className="text-sm text-gray-400 mb-2 block">How many weeks/months postpartum are you?</label>
          <input value={stage} onChange={e => setStage(e.target.value)}
            placeholder="e.g., 6 weeks, 3 months, 5 months"
            className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white placeholder-gray-500" />
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            { key: "checkin", label: "📋 Daily Check-In", color: "from-pink-600 to-rose-600", desc: "Screen and track symptoms" },
            { key: "resources", label: "🔍 Resource Finder", color: "from-violet-600 to-purple-600", desc: "Find support near you" },
            { key: "selfcare", label: "🌿 Self-Care Plan", color: "from-emerald-600 to-teal-600", desc: "Personalized care for new parents" },
          ].map(action => (
            <button
              key={action.key}
              onClick={() => { setMode(action.key as "checkin" | "resources" | "selfcare"); setResult(null); }}
              className={`bg-gradient-to-r ${action.color} p-5 rounded-2xl text-left hover:opacity-90 transition-opacity border border-white/10`}
            >
              <div className="text-lg font-bold text-white mb-1">{action.label}</div>
              <div className="text-sm text-white/80">{action.desc}</div>
            </button>
          ))}
        </div>

        {/* Check-in Questions */}
        {mode === "checkin" && (
          <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-5 mb-4">
            {QUESTIONS.map(q => (
              <div key={q.id} className="mb-5">
                <div className="text-sm text-gray-300 mb-2">{q.q}</div>
                <div className="flex flex-wrap gap-2">
                  {q.options.map(opt => (
                    <button key={opt}
                      onClick={() => setResponses(prev => ({ ...prev, [q.id]: opt }))}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                        responses[q.id] === opt ? "bg-pink-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={() => callGenerate("screen")}
              disabled={loading || Object.keys(responses).length === 0}
              className="bg-pink-600 hover:bg-pink-500 disabled:bg-pink-900 text-white px-8 py-3 rounded-xl font-medium transition-colors mt-2">
              {loading ? "Analyzing..." : "Get My Check-In Summary"}
            </button>
          </div>
        )}

        {mode === "resources" && (
          <button onClick={() => callGenerate("resource")}
            disabled={loading}
            className="bg-violet-600 hover:bg-violet-500 disabled:bg-violet-900 text-white px-8 py-3 rounded-xl font-medium transition-colors mb-4">
            {loading ? "Finding resources..." : "Find Resources"}
          </button>
        )}

        {mode === "selfcare" && (
          <button onClick={() => callGenerate("selfCare")}
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 text-white px-8 py-3 rounded-xl font-medium transition-colors mb-4">
            {loading ? "Generating..." : "Generate My Self-Care Plan"}
          </button>
        )}

        {result && (
          <div className="bg-gray-800/80 border border-pink-500/30 rounded-2xl p-6 mb-6">
            <div className="text-sm text-pink-400 font-semibold mb-3">AI Response</div>
            <div className="text-gray-200 whitespace-pre-wrap leading-relaxed">{result}</div>
          </div>
        )}

        {/* Static Resources */}
        <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-5 mt-6">
          <h3 className="text-white font-semibold mb-3">📞 Crisis & Support Hotlines</h3>
          <div className="space-y-2 text-sm">
            <div className="bg-gray-700/50 p-3 rounded-lg">
              <span className="text-pink-300 font-semibold">Postpartum Support International:</span>
              <span className="text-white ml-2">1-800-944-4773</span>
            </div>
            <div className="bg-gray-700/50 p-3 rounded-lg">
              <span className="text-pink-300 font-semibold">SAMHSA Helpline:</span>
              <span className="text-white ml-2">1-800-662-4357 (24/7)</span>
            </div>
            <div className="bg-gray-700/50 p-3 rounded-lg">
              <span className="text-pink-300 font-semibold">Crisis Text Line:</span>
              <span className="text-white ml-2">Text HOME to 741741</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
