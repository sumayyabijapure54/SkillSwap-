const express = require("express");
const Anthropic = require("@anthropic-ai/sdk");
const AIQuery = require("../models/AIQuery");
const protect = require("../middleware/auth");

const router = express.Router();

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// @route POST /api/ai/ask
router.post("/ask", protect, async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ message: "Query is required" });
    }

    // Check cache for an identical prior question (case-insensitive)
    const cached = await AIQuery.findOne({
      query: { $regex: `^${query.trim()}$`, $options: "i" },
    });

    if (cached) {
      return res.json({ response: cached.response, cached: true });
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: `You are a helpful study assistant for a skill-sharing platform called SkillSwap. Answer clearly and concisely.\n\nQuestion: ${query}`,
        },
      ],
    });

    const responseText = message.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    // Save for caching + user history
    await AIQuery.create({ user: req.userId, query, response: responseText });

    res.json({ response: responseText, cached: false });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/ai/history  → user's past questions
router.get("/history", protect, async (req, res) => {
  const history = await AIQuery.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
  res.json(history);
});

module.exports = router;