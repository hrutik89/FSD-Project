const express = require("express");
const router = express.Router();
const { getTeachers, createTeacher, updateTeacher, deactivateTeacher } = require("../controllers/teacherController");
const { authorize } = require("../middleware/authMiddleware");

router.get("/", authorize("admin"), getTeachers);
router.post("/", authorize("admin"), createTeacher);
router.put("/:id", authorize("admin"), updateTeacher);
router.delete("/:id", authorize("admin"), deactivateTeacher);

module.exports = router;
