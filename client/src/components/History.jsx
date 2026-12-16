import { useEffect, useState } from "react";
import { getClientId } from "../clientId";

const BADGE = {
  Safe: "bg-green-700",
  Suspicious: "bg-amber-800",
  "Likely Phishing": "bg-red-700",
};

function History({ language, t }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Load the saved analyses once, when the page opens.
  useEffect(() => {
    fetch("/api/history", { headers: { "X-Client-Id": getClientId() } })
      .then((res) => {
        if (!res.ok) throw new Error("History failed");
        return res.json();
      })
      .then((data) => setItems(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-lg">{t.loading}</p>;

  if (error) {
    return (
      <p className="p-4 bg-red-100 border-2 border-red-700 text-red-900 rounded-lg">
        {t.historyError}
      </p>
    );
  }

  if (items.length === 0) return <p className="text-lg">{t.historyEmpty}</p>;

  const locale = language === "ar" ? "ar-EG" : "en-GB";

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4">{t.historyTitle}</h2>
      <div className="overflow-x-auto">
        <table className="w-full bg-white border-2 border-slate-300 text-base">
          <thead className="bg-slate-100">
            <tr>
              <th scope="col" className="p-3 text-start">{t.date}</th>
              <th scope="col" className="p-3 text-start">{t.score}</th>
              <th scope="col" className="p-3 text-start">{t.result}</th>
              <th scope="col" className="p-3 text-start">{t.input}</th>
              <th scope="col" className="p-3 text-start">{t.warnings}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id} className="border-t border-slate-300">
                <td className="p-3">{new Date(item.createdAt).toLocaleString(locale)}</td>
                <td className="p-3 font-bold">
                  <span dir="ltr">{item.score} / 100</span>
                </td>
                <td className="p-3">
                  <span className={`inline-block px-3 py-1 rounded-full text-white font-semibold ${BADGE[item.classification] || "bg-slate-700"}`}>
                    {t.labels[item.classification]}
                  </span>
                </td>
                <td className="p-3">{item.inputType === "file" ? t.inputFile : t.inputText}</td>
                <td className="p-3">{item.reasons.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default History;
