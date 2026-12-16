
const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getAnalytics
} = require("../controllers/dashboardController");

const { authorize } = require("../middleware/authMiddleware");

router.get(
  "/stats",
  authorize("admin", "headmaster", "teacher"),
  getDashboardStats
);

router.get(
  "/analytics",
  authorize("admin", "headmaster", "teacher"),
  getAnalytics
);

module.exports = router;
