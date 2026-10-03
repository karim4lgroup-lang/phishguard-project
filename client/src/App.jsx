import { useState } from "react";

function App() {
  const [emailText, setEmailText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    setError("");
    setResult(null);

    if (!emailText.trim()) {
      setError("Please paste the email content first.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailText }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Could not connect to the server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">PhishGuard</h1>
        <p className="text-lg mb-6">
          Paste an email below to check if it might be a phishing attempt.
        </p>

        <label htmlFor="email-input" className="block text-lg font-semibold mb-2">
          Email content
        </label>
        <textarea
          id="email-input"
          value={emailText}
          onChange={(e) => setEmailText(e.target.value)}
          rows={10}
          placeholder="Paste the full email here, including the From and Subject lines if you have them."
          className="w-full p-4 text-base bg-white border-2 border-slate-400 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-300 focus:border-blue-700"
        />

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="mt-4 px-6 py-3 text-lg font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:bg-slate-500"
        >
          {loading ? "Analyzing..." : "Analyze Email"}
        </button>

        <div aria-live="polite" className="mt-6">
          {error && (
            <p className="p-4 bg-red-100 border-2 border-red-700 text-red-900 rounded-lg">
              {error}
            </p>
          )}

          {result && (
            <section className="p-6 bg-white border-2 border-slate-300 rounded-lg">
              <p className="text-2xl font-bold">Score: {result.score} / 100</p>
              <p className="text-xl mt-1">Result: {result.classification}</p>

              <h2 className="text-lg font-semibold mt-4">Why?</h2>
              {result.reasons.length === 0 ? (
                <p>No warning signs were found.</p>
              ) : (
                <ul className="list-disc pl-6 space-y-1">
                  {result.reasons.map((reason, index) => (
                    <li key={index}>{reason}</li>
                  ))}
                </ul>
              )}

              <h2 className="text-lg font-semibold mt-4">What should you do?</h2>
              <ul className="list-disc pl-6 space-y-1">
                {result.recommendations.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export default App;