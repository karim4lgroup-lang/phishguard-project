const mongoose = require("mongoose");

const reasonSchema = new mongoose.Schema(
  { en: String, ar: String },
  { _id: false }
);

// One saved analysis. There is no field for the email body, subject or sender:
// only the result is stored, so the email itself is never saved.
const analysisSchema = new mongoose.Schema(
  {
    score: { type: Number, required: true },
    classification: { type: String, required: true },
    reasons: [reasonSchema],
    inputType: { type: String, enum: ["text", "file"], required: true },
    urlCount: Number,
    attachmentCount: Number,
        // A random id made by the user's browser, so each browser sees only its own history.
    // It does not say who the user is.
    clientId: { type: String, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Analysis", analysisSchema);
