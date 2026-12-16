const User = require("../models/User");
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getTeachers = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || "").trim();
    const filter = { role: "teacher", $and: [{ $or: [{ isActive: true }, { isActive: { $exists: false } }] }, { $or: [{ approved: true }, { approved: { $exists: false } }] }] };
    if (search) {
      filter.$or = [
        { name: { $regex: escapeRegex(search), $options: "i" } },
        { email: { $regex: escapeRegex(search), $options: "i" } }
      ];
    }
    const [teachers, total] = await Promise.all([
      User.find(filter).select("name email role isActive createdAt").sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(filter)
    ]);
    return res.status(200).json({ success: true, teachers, pagination: { currentPage: page, totalPages: Math.ceil(total / limit), total, limit } });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch teachers" });
  }
};

const createTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: "Name, email and password are required" });
    if (String(password).length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(409).json({ success: false, message: "Email is already registered" });

    const teacher = await User.create({ name: String(name).trim(), email: normalizedEmail, password, role: "teacher" });
    return res.status(201).json({ success: true, message: "Teacher account created", teacher: { id: teacher._id, name: teacher.name, email: teacher.email, role: teacher.role, isActive: teacher.isActive } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "Email is already registered" });
    if (error.name === "ValidationError") return res.status(400).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: "Failed to create teacher" });
  }
};

const updateTeacher = async (req, res) => {
  try {
    const teacher = await User.findOne({ _id: req.params.id, role: "teacher" });
    if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });
    const { name, email, isActive } = req.body;
    if (name !== undefined) teacher.name = String(name).trim();
    if (email !== undefined) teacher.email = String(email).trim().toLowerCase();
    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") return res.status(400).json({ success: false, message: "isActive must be a boolean" });
      teacher.isActive = isActive;
    }
    await teacher.save();
    return res.status(200).json({ success: true, message: "Teacher updated", teacher: { id: teacher._id, name: teacher.name, email: teacher.email, role: teacher.role, isActive: teacher.isActive } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "Email is already registered" });
    if (error.name === "ValidationError") return res.status(400).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: "Failed to update teacher" });
  }
};

const deactivateTeacher = async (req, res) => {
  try {
    const teacher = await User.findOne({ _id: req.params.id, role: "teacher" });
    if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });
    if (!teacher.isActive) return res.status(409).json({ success: false, message: "Teacher is already inactive" });
    teacher.isActive = false;
    await teacher.save();
    return res.status(200).json({ success: true, message: "Teacher deactivated", teacher: { id: teacher._id, name: teacher.name, email: teacher.email, isActive: teacher.isActive } });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to deactivate teacher" });
  }
};

module.exports = { getTeachers, createTeacher, updateTeacher, deactivateTeacher };
