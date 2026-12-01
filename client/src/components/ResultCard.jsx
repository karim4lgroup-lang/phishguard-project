import SpeechControls from "./SpeechControls";

const STYLES = {
  Safe: { box: "bg-green-50 border-green-700", badge: "bg-green-700", icon: "✓" },
  Suspicious: { box: "bg-amber-50 border-amber-700", badge: "bg-amber-800", icon: "!" },
  "Likely Phishing": { box: "bg-red-50 border-red-700", badge: "bg-red-700", icon: "⚠" },
};

function ResultCard({ result, language, t }) {
  const style = STYLES[result.classification] || STYLES.Suspicious;
  const arrow = language === "ar" ? "←" : "→";

  return (
    <section className={`p-6 border-2 rounded-lg ${style.box}`}>
      <div className="flex items-center gap-5">
        <div className={`flex flex-col items-center justify-center w-24 h-24 rounded-full text-white ${style.badge}`}>
          <span className="sr-only">{t.riskScore}</span>
          <span className="text-3xl font-bold">{result.score}</span>
          <span className="text-sm" dir="ltr">/ 100</span>
        </div>
        <p className="text-2xl font-bold">
          <span aria-hidden="true">{style.icon} </span>
          {t.labels[result.classification]}
        </p>
      </div>

      <SpeechControls key={language} result={result} language={language} t={t} />

      <h2 className="text-xl font-semibold mt-6 mb-2">{t.why}</h2>
      {result.reasons.length === 0 ? (
        <p className="text-lg">{t.noReasons}</p>
      ) : (
        <ul className="space-y-2">
          {result.reasons.map((reason, index) => (
            <li key={index} className="flex gap-2 text-lg">
              <span aria-hidden="true">⚠</span>
              <span>{reason[language]}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="text-xl font-semibold mt-6 mb-2">{t.whatToDo}</h2>
      <ul className="space-y-2">
        {result.recommendations.map((tip, index) => (
          <li key={index} className="flex gap-2 text-lg">
            <span aria-hidden="true">{arrow}</span>
            <span>{tip[language]}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm text-slate-700">{t.disclaimer}</p>
    </section>
  );
}

export default ResultCard;