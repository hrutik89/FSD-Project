const Student = require("../models/Student");
const SchoolClass = require("../models/Class");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET active students with search, class filter and pagination
const getStudents = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || "").trim();
    const classId = req.query.classId;
    const filter = { isActive: true };
    let teacherClassIds = null;
    if (req.user?.role === "teacher") {
      const assignedClasses = await SchoolClass.find({ classTeacher: req.user._id }).select("_id");
      teacherClassIds = assignedClasses.map(c => c._id);
      filter.class = { $in: teacherClassIds };
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { admissionNumber: regex }
      ];
    }
    if (classId) {
      if (teacherClassIds && !teacherClassIds.some(id => String(id) === String(classId))) {
        filter.class = { $in: [] };
      } else {
        filter.class = classId;
      }
    }

    const [students, totalStudents] = await Promise.all([
      Student.find(filter)
        .populate("class", "className section academicYear")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Student.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      students,
      pagination: { currentPage: page, totalPages: Math.ceil(totalStudents / limit), totalStudents, limit }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch students" });
  }
};

const createStudent = async (req, res) => {
  try {
    const { admissionNumber, firstName, lastName, class: classId } = req.body;
    if (!admissionNumber || !firstName || !lastName || !classId) {
      return res.status(400).json({ success: false, message: "Admission number, first name, last name and class are required" });
    }
    const existingStudent = await Student.findOne({ admissionNumber: String(admissionNumber).trim().toUpperCase() });
    if (existingStudent) return res.status(409).json({ success: false, message: "Admission number already exists" });
    const classExists = await SchoolClass.findById(classId);
    if (!classExists) return res.status(404).json({ success: false, message: "Class not found" });

    const student = await Student.create({ ...req.body, admissionNumber: String(admissionNumber).trim().toUpperCase(), isActive: true });
    await student.populate("class", "className section academicYear");
    return res.status(201).json({ success: true, message: "Student created successfully", student });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "Admission number already exists" });
    if (error.name === "ValidationError") return res.status(400).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: "Failed to create student" });
  }
};

const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });
    if (!student.isActive) return res.status(409).json({ success: false, message: "Student is inactive" });

    const allowedFields = ["admissionNumber", "firstName", "lastName", "dateOfBirth", "gender", "class", "parentName", "parentPhone", "address"];
    const updates = {};
    for (const field of allowedFields) if (field in req.body) updates[field] = req.body[field];
    if (updates.class) {
      const classExists = await SchoolClass.findById(updates.class);
      if (!classExists) return res.status(404).json({ success: false, message: "Class not found" });
    }
    if (updates.admissionNumber) updates.admissionNumber = String(updates.admissionNumber).trim().toUpperCase();

    const updatedStudent = await Student.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate("class", "className section academicYear");
    return res.status(200).json({ success: true, message: "Student updated successfully", student: updatedStudent });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "Admission number already exists" });
    if (error.name === "ValidationError") return res.status(400).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: "Failed to update student" });
  }
};

// Soft delete: keep records for historical attendance and reporting.
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });
    if (!student.isActive) return res.status(409).json({ success: false, message: "Student is already inactive" });
    student.isActive = false;
    await student.save();
    return res.status(200).json({ success: true, message: "Student deactivated successfully", student });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to deactivate student" });
  }
};

module.exports = { getStudents, createStudent, updateStudent, deleteStudent };
