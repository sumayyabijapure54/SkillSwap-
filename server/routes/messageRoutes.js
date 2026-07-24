const express = require("express");
const Message = require("../models/Message");
const protect = require("../middleware/auth");

const router = express.Router();

// @route GET /api/messages/:userId  → conversation between me and :userId
router.get("/:userId", protect, async (req, res) => {
  const messages = await Message.find({
    $or: [
      { sender: req.userId, receiver: req.params.userId },
      { sender: req.params.userId, receiver: req.userId },
    ],
  }).sort({ createdAt: 1 });

  res.json(messages);
});

module.exports = router;