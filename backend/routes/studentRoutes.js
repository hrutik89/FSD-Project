const express = require("express");
const router = express.Router();
const { getStudents, createStudent, updateStudent, deleteStudent } = require("../controllers/studentController");
const { authorize } = require("../middleware/authMiddleware");

router.get("/", authorize("admin", "headmaster", "teacher"), getStudents);
router.post("/", authorize("admin", "headmaster"), createStudent);
router.put("/:id", authorize("admin", "headmaster"), updateStudent);
router.delete("/:id", authorize("admin", "headmaster"), deleteStudent);

module.exports = router;
