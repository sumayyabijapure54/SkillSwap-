const express = require("express");
const Session = require("../models/Session");
const protect = require("../middleware/auth");

const router = express.Router();

// @route POST /api/sessions  → create/request a session
router.post("/", protect, async (req, res) => {
  try {
    const { learner, skill, startTime, endTime, notes } = req.body;

    // Conflict check: does the host already have a session overlapping this time?
    const overlapping = await Session.findOne({
      host: req.userId,
      status: { $in: ["pending", "confirmed"] },
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } },
      ],
    });

    if (overlapping) {
      return res.status(409).json({ message: "You already have a session in this time slot" });
    }

    const session = await Session.create({
      host: req.userId,
      learner,
      skill,
      startTime,
      endTime,
      notes,
    });

    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/sessions/mine  → all sessions where I'm host or learner
router.get("/mine", protect, async (req, res) => {
  const sessions = await Session.find({
    $or: [{ host: req.userId }, { learner: req.userId }],
  })
    .populate("host", "name email")
    .populate("learner", "name email")
    .sort({ startTime: 1 });

  res.json(sessions);
});

// @route PUT /api/sessions/:id  → update status (confirm/cancel/complete) or details
router.put("/:id", protect, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Session not found" });

    // Only host or learner involved can modify
    if (![session.host.toString(), session.learner.toString()].includes(req.userId)) {
      return res.status(403).json({ message: "Not authorized to modify this session" });
    }

    const { status, notes, startTime, endTime } = req.body;
    if (status) session.status = status;
    if (notes !== undefined) session.notes = notes;
    if (startTime) session.startTime = startTime;
    if (endTime) session.endTime = endTime;

    await session.save();
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/sessions/:id
router.delete("/:id", protect, async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) return res.status(404).json({ message: "Session not found" });

  if (![session.host.toString(), session.learner.toString()].includes(req.userId)) {
    return res.status(403).json({ message: "Not authorized to delete this session" });
  }

  await session.deleteOne();
  res.json({ message: "Session deleted" });
});

module.exports = router;