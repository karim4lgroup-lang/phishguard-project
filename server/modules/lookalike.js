// Helpers for look-alike tricks, where attackers swap letters that look the same:
// "NetfIlx" (capital i instead of l), "paypa1" (number 1), or "WеllsFаrgо"
// written with Cyrillic letters that look exactly like Latin ones.

// Cyrillic and Greek letters that look like Latin letters.
const CONFUSABLES = {
  а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x", і: "i", ј: "j", ѕ: "s", һ: "h", ԁ: "d", ӏ: "l",
  А: "a", В: "b", Е: "e", К: "k", М: "m", Н: "h", О: "o", Р: "p", С: "c", Т: "t", Х: "x", І: "i",
  α: "a", ο: "o", ρ: "p", ν: "v", τ: "t", ι: "i", κ: "k",
  Α: "a", Β: "b", Ε: "e", Η: "h", Ι: "i", Κ: "k", Μ: "m", Ν: "n", Ο: "o", Ρ: "p", Τ: "t", Χ: "x", Υ: "y", Ζ: "z",
};

// Reduces a text to a "skeleton" so look-alikes become equal:
// Cyrillic/Greek look-alikes -> Latin, 0 -> o, 1/i -> l, rn -> m, vv -> w.
function skeleton(text) {
  return [...(text || "")]
    .map((ch) => CONFUSABLES[ch] || ch)
    .join("")
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/[1i|]/g, "l")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
}

// Letters and digits only, so "Pay Pal" and "PayPal" both become "paypal".
function compact(text) {
  return skeleton(text).replace(/[^a-z0-9]/g, "");
}

// True when one word mixes Latin letters with Cyrillic or Greek letters.
// Real names do not do this; it is a trick to look like a known brand.
function hasMixedScripts(text) {
  return (text || "").split(/\s+/).some((word) => /[A-Za-z]/.test(word) && /[Ͱ-ϿЀ-ӿ]/.test(word));
}

module.exports = { skeleton, compact, hasMixedScripts };
