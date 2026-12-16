const SchoolClass = require("../models/Class");
const Student = require("../models/Student");
const User = require("../models/User");

const getClasses = async (req, res) => {
  try {
    const classFilter = req.user?.role === "teacher" ? { classTeacher: req.user._id } : {};
    const classes = await SchoolClass.find(classFilter)
      .populate("classTeacher", "name email")
      .sort({ className: 1, section: 1, academicYear: 1 });
    const counts = await Student.aggregate([
      { $group: { _id: "$class", count: { $sum: 1 } } }
    ]);
    const countMap = new Map(counts.map(x => [String(x._id), x.count]));
    const result = classes.map(c => ({ ...c.toObject(), studentCount: countMap.get(String(c._id)) || 0 }));
    return res.status(200).json({ success: true, count: result.length, classes: result });
  } catch (error) {
    console.error("Get classes error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch classes" });
  }
};

const getClassById = async (req, res) => {
  try {
    const classQuery = req.user?.role === "teacher"
      ? { _id: req.params.id, classTeacher: req.user._id }
      : { _id: req.params.id };
    const schoolClass = await SchoolClass.findOne(classQuery).populate("classTeacher", "name email");
    if (!schoolClass) return res.status(404).json({ success: false, message: "Class not found" });
    const studentCount = await Student.countDocuments({ class: schoolClass._id });
    return res.status(200).json({ success: true, class: { ...schoolClass.toObject(), studentCount } });
  } catch (error) {
    return res.status(400).json({ success: false, message: "Invalid class ID" });
  }
};

const validatePayload = async (body) => {
  const className = String(body.className || "").trim();
  const section = String(body.section || "").trim().toUpperCase();
  const academicYear = String(body.academicYear || "").trim();
  const capacity = Number(body.capacity ?? 50);
  if (!className || !section || !academicYear) return { error: "Class name, section and academic year are required" };
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) return { error: "Capacity must be between 1 and 500" };
  let classTeacher = body.classTeacher || null;
  if (classTeacher) {
    const teacher = await User.findOne({ _id: classTeacher, role: "teacher", isActive: true });
    if (!teacher) return { error: "Select a valid active teacher" };
  }
  return { data: { className, section, academicYear, capacity, classTeacher } };
};

const createClass = async (req, res) => {
  try {
    const validation = await validatePayload(req.body);
    if (validation.error) return res.status(400).json({ success: false, message: validation.error });
    const newClass = await SchoolClass.create(validation.data);
    return res.status(201).json({ success: true, message: "Class created successfully", class: newClass });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "This class, section and academic year already exist" });
    return res.status(400).json({ success: false, message: "Failed to create class" });
  }
};

const updateClass = async (req, res) => {
  try {
    const validation = await validatePayload(req.body);
    if (validation.error) return res.status(400).json({ success: false, message: validation.error });
    const updated = await SchoolClass.findByIdAndUpdate(req.params.id, validation.data, { new: true, runValidators: true }).populate("classTeacher", "name email");
    if (!updated) return res.status(404).json({ success: false, message: "Class not found" });
    return res.status(200).json({ success: true, message: "Class updated successfully", class: updated });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "This class, section and academic year already exist" });
    return res.status(400).json({ success: false, message: "Failed to update class" });
  }
};

const deleteClass = async (req, res) => {
  try {
    const schoolClass = await SchoolClass.findById(req.params.id);
    if (!schoolClass) return res.status(404).json({ success: false, message: "Class not found" });
    const studentCount = await Student.countDocuments({ class: schoolClass._id });
    if (studentCount > 0) return res.status(409).json({ success: false, message: `Cannot delete this class while ${studentCount} student(s) are assigned. Move or remove students first.` });
    await schoolClass.deleteOne();
    return res.status(200).json({ success: true, message: "Class deleted successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: "Failed to delete class" });
  }
};

module.exports = { getClasses, getClassById, createClass, updateClass, deleteClass };
