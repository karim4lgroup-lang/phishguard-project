function classify(score) {
  if (score <= 30) return "Safe";
  if (score <= 60) return "Suspicious";
  return "Likely Phishing";
}

function getRecommendations(classification) {
  if (classification === "Safe") {
    return [
      {
        en: "No strong warning signs were found, but always stay careful.",
        ar: "لم يتم العثور على علامات تحذير قوية، لكن كن حذرًا دائمًا.",
      },
      {
        en: "If something feels wrong, contact the sender using a phone number or website you already trust.",
        ar: "إذا شعرت أن هناك شيئًا غريبًا، تواصل مع المرسل عبر رقم هاتف أو موقع تثق به.",
      },
    ];
  }

  if (classification === "Suspicious") {
    return [
      {
        en: "Do not click any links until you confirm the email is real.",
        ar: "لا تضغط على أي روابط حتى تتأكد أن الإيميل حقيقي.",
      },
      {
        en: "Do not download or open any attachments.",
        ar: "لا تقم بتحميل أو فتح أي مرفقات.",
      },
      {
        en: "Contact the company directly using its official website or phone number.",
        ar: "تواصل مع الشركة مباشرة من خلال موقعها الرسمي أو رقم هاتفها.",
      },
    ];
  }

  return [
    {
      en: "Do not click any links or open any attachments.",
      ar: "لا تضغط على أي روابط ولا تفتح أي مرفقات.",
    },
    {
      en: "Do not reply or share any personal information, passwords, or codes.",
      ar: "لا ترد ولا تشارك أي معلومات شخصية أو كلمات مرور أو أكواد.",
    },
    {
      en: "Delete the email or report it as phishing to your email provider.",
      ar: "احذف الإيميل أو أبلغ عنه كتصيد احتيالي لمزود البريد الخاص بك.",
    },
    {
      en: "If you already entered your password, change it immediately.",
      ar: "إذا كنت قد أدخلت كلمة المرور بالفعل، غيّرها فورًا.",
    },
  ];
}

module.exports = { classify, getRecommendations };