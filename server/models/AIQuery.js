const mongoose = require("mongoose");

const aiQuerySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    query: { type: String, required: true },
    response: { type: String, required: true },
  },
  { timestamps: true }
);

// Index for fast cache lookups on repeated common questions
aiQuerySchema.index({ query: 1 });

module.exports = mongoose.model("AIQuery", aiQuerySchema);