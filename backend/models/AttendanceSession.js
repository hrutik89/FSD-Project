const mongoose = require("mongoose");
const schema = new mongoose.Schema({ class: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true }, date: { type: Date, required: true }, status: { type: String, enum: ["Draft", "Submitted", "Locked"], default: "Draft" }, submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, submittedAt: Date, lockedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, lockedAt: Date }, { timestamps: true });
schema.index({ class: 1, date: 1 }, { unique: true });
module.exports = mongoose.model("AttendanceSession", schema);
