const express = require("express");
const User = require("../models/User");
const protect = require("../middleware/auth");

const router = express.Router();

// @route GET /api/users/me
router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.userId).select("-password");
  res.json(user);
});

// @route PUT /api/users/me
router.put("/me", protect, async (req, res) => {
  const { name, bio, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.userId,
    { name, bio, avatar },
    { new: true }
  ).select("-password");
  res.json(user);
});

module.exports = router;