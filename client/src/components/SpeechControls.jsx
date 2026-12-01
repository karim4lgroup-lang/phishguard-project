import { useEffect, useRef, useState } from "react";

const RATES = [0.75, 1, 1.25, 1.5];

// Prefer a voice installed on the device for the chosen language,
// so the results are not sent to an online speech service.
function pickVoice(voices, language) {
  const matching = voices.filter((voice) => voice.lang.toLowerCase().startsWith(language));
  return matching.find((voice) => voice.localService) || matching[0] || null;
}

function SpeechControls({ result, language, t }) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [status, setStatus] = useState("idle");
  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState([]);
  const runId = useRef(0);

  // Voices load in the background in some browsers, so listen for them.
  useEffect(() => {
    if (!supported) return undefined;
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices());
    load();
    synth.addEventListener("voiceschanged", load);
    // Leaving the result (new analysis, other language, other tab) stops the reading.
    return () => {
      synth.removeEventListener("voiceschanged", load);
      runId.current += 1;
      synth.cancel();
    };
  }, [supported]);

  if (!supported) {
    return <p className="mt-4 text-base">{t.speechUnsupported}</p>;
  }

  const voice = pickVoice(voices, language);

  // The spoken summary: result, score, each warning, then what to do.
  function buildParts() {
    const parts = [t.speechSummary(t.spokenLabels[result.classification], result.score, result.reasons.length)];
    result.reasons.forEach((reason, index) => parts.push(`${t.speechWarning} ${index + 1}. ${reason[language]}`));
    parts.push(t.whatToDo);
    result.recommendations.forEach((tip) => parts.push(tip[language]));
    return parts;
  }

  function start() {
    const synth = window.speechSynthesis;
    synth.cancel();
    const id = ++runId.current;
    const parts = buildParts();

    // One sentence per utterance: long texts get cut off in some browsers.
    parts.forEach((text, index) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice ? voice.lang : language === "ar" ? "ar-EG" : "en-US";
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.onerror = () => {
        if (runId.current === id) setStatus("idle");
      };
      if (index === parts.length - 1) {
        utterance.onend = () => {
          if (runId.current === id) setStatus("idle");
        };
      }
      synth.speak(utterance);
    });

    setStatus("speaking");
  }

  function pause() {
    window.speechSynthesis.pause();
    setStatus("paused");
  }

  function resume() {
    window.speechSynthesis.resume();
    setStatus("speaking");
  }

  function stop() {
    runId.current += 1;
    window.speechSynthesis.cancel();
    setStatus("idle");
  }

  const buttonClass =
    "px-4 py-2 text-base font-semibold rounded-lg border-2 border-slate-700 bg-white hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50";

  return (
    <div role="group" aria-label={t.speechControls} className="mt-5 flex flex-wrap items-center gap-3">
      {status === "idle" && (
        <button onClick={start} className={buttonClass}>
          <span aria-hidden="true">🔊 </span>
          {t.readAloud}
        </button>
      )}
      {status === "speaking" && (
        <button onClick={pause} className={buttonClass}>
          {t.pause}
        </button>
      )}
      {status === "paused" && (
        <button onClick={resume} className={buttonClass}>
          {t.resume}
        </button>
      )}
      <button onClick={stop} disabled={status === "idle"} className={buttonClass}>
        {t.stop}
      </button>

      <label htmlFor="speech-rate" className="text-base font-semibold">
        {t.speed}
      </label>
      <select
        id="speech-rate"
        value={rate}
        onChange={(e) => setRate(Number(e.target.value))}
        disabled={status !== "idle"}
        className="px-3 py-2 text-base border-2 border-slate-700 rounded-lg bg-white focus:outline-none focus:ring-4 focus:ring-blue-300"
      >
        {RATES.map((value) => (
          <option key={value} value={value}>
            {value}x
          </option>
        ))}
      </select>

      {voices.length > 0 && !voice && <p className="w-full text-base">{t.noVoice}</p>}
    </div>
  );
}

export default SpeechControls;
