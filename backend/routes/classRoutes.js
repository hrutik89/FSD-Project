const express = require("express");
const router = express.Router();
const { getClasses, getClassById, createClass, updateClass, deleteClass } = require("../controllers/classController");
const { authorize } = require("../middleware/authMiddleware");

router.get("/", authorize("admin", "headmaster", "teacher"), getClasses);
router.get("/:id", authorize("admin", "headmaster", "teacher"), getClassById);
router.post("/", authorize("admin", "headmaster"), createClass);
router.put("/:id", authorize("admin", "headmaster"), updateClass);
router.delete("/:id", authorize("admin", "headmaster"), deleteClass);

module.exports = router;
