const express = require("express");

const SkillGap = require("../models/SkillGap");
const SkillTestResult = require("../models/SkillTestResult");
const ProjectEvidence = require("../models/ProjectEvidence");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const Roadmap = require("../models/Roadmap");
const User = require("../models/User");
const authMiddleware = require("../middleware/auth");
const { buildReadinessPayload } = require("../services/readinessService");

const router = express.Router();

router.use(authMiddleware);

router.get("/me", async (req, res) => {
  try {
    const userId = req.user.userId;

    const [user, gap, testCount, projects, latestResume, roadmap] = await Promise.all([
      User.findById(userId).select("targetRole").lean(),
      SkillGap.findOne({ userId }).lean(),
      SkillTestResult.countDocuments({ userId }),
      ProjectEvidence.find({ userId }).lean(),
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      Roadmap.findOne({ userId }).lean(),
    ]);
    const targetRole = user?.targetRole?.trim() || "";
    const currentGap = gap?.targetRole?.trim() === targetRole ? gap : null;
    const currentRoadmap = roadmap?.targetRole?.trim() === targetRole ? roadmap : null;

    const payload = buildReadinessPayload({
      gapSkills: currentGap?.skills || [],
      testCount,
      projects,
      latestResume,
      roadmap: currentRoadmap,
    });

    res.json({
      targetRole,
      analyzedAt: currentGap?.analyzedAt || null,
      ...payload,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to compute career readiness", error: error.message });
  }
});

module.exports = router;
