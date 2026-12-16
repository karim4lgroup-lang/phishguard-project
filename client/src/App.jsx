import { useEffect, useRef, useState } from "react";
import ResultCard from "./components/ResultCard";
import History from "./components/History";
import translations from "./translations";
import { getClientId } from "./clientId";

function App() {
  const [language, setLanguage] = useState("en");
  const [view, setView] = useState("analyze");
  const [emailText, setEmailText] = useState("");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  function toggleLanguage() {
    setLanguage(language === "en" ? "ar" : "en");
  }

  function removeFile() {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleAnalyze() {
    setError("");
    setResult(null);

    if (!file && !emailText.trim()) {
      setError("empty");
      return;
    }

    setLoading(true);

    try {
      let response;

      if (file) {
        const formData = new FormData();
        formData.append("emailFile", file);
        response = await fetch("/api/analyze-file", {
          method: "POST",
          headers: { "X-Client-Id": getClientId() },
          body: formData,
        });
      } else {
        response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Client-Id": getClientId() },
          body: JSON.stringify({ emailText }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        setError("request");
      } else {
        setResult(data);
      }
    } catch {
      setError("server");
    } finally {
      setLoading(false);
    }
  }

  const tabClass = (name) =>
    `px-4 py-2 text-lg font-semibold rounded-lg border-2 focus:outline-none focus:ring-4 focus:ring-blue-300 ${
      view === name ? "bg-blue-700 text-white border-blue-700" : "bg-white border-slate-600 hover:bg-slate-100"
    }`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold">{t.title}</h1>
          <button
            onClick={toggleLanguage}
            aria-label={t.switchLabel}
            className="px-4 py-2 text-base font-semibold border-2 border-slate-600 rounded-lg bg-white hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-blue-300"
          >
            {t.switchButton}
          </button>
        </div>

        <nav className="flex gap-3 my-4">
          <button onClick={() => setView("analyze")} aria-pressed={view === "analyze"} className={tabClass("analyze")}>
            {t.tabAnalyze}
          </button>
          <button onClick={() => setView("history")} aria-pressed={view === "history"} className={tabClass("history")}>
            {t.tabHistory}
          </button>
        </nav>

        {view === "history" ? (
          <History language={language} t={t} />
        ) : (
          <>
            <p className="text-lg mb-2">{t.intro}</p>
            <p className="mb-6 p-3 bg-blue-50 border-2 border-blue-700 rounded-lg text-base">{t.privacyNote}</p>

            <label htmlFor="email-input" className="block text-lg font-semibold mb-2">
              {t.emailLabel}
            </label>
            <textarea
              id="email-input"
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              rows={8}
              dir="auto"
              placeholder={t.placeholder}
              className="w-full p-4 text-base bg-white border-2 border-slate-400 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-300 focus:border-blue-700"
            />

            <div className="mt-4">
              <label htmlFor="file-input" className="block text-lg font-semibold mb-2">
                {t.fileLabel}
              </label>
              <input
                id="file-input"
                ref={fileInputRef}
                type="file"
                accept=".eml"
                onChange={(e) => setFile(e.target.files[0] || null)}
                className="block text-base file:me-4 file:px-4 file:py-2 file:rounded-lg file:border-2 file:border-slate-500 file:bg-white file:font-semibold hover:file:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-blue-300 rounded-lg"
              />
              {file && (
                <p className="mt-2 text-base">
                  {t.selected} <strong dir="ltr">{file.name}</strong>. {t.fileNote}{" "}
                  <button
                    onClick={removeFile}
                    className="underline text-blue-800 font-semibold focus:outline-none focus:ring-4 focus:ring-blue-300 rounded"
                  >
                    {t.removeFile}
                  </button>
                </p>
              )}
            </div>

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="mt-6 px-6 py-3 text-lg font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:bg-slate-500"
            >
              {loading ? t.analyzing : t.analyze}
            </button>

            <div aria-live="polite" className="mt-6">
              {error && (
                <p className="p-4 bg-red-100 border-2 border-red-700 text-red-900 rounded-lg">{t.errors[error]}</p>
              )}
              {result && <ResultCard result={result} language={language} t={t} />}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default App;
