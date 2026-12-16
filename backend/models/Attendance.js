const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: ["Present", "Absent", "Late", "Excused"],
      required: true
    },

    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    remarks: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate attendance for a student on the same date
attendanceSchema.index(
  { student: 1, date: 1 },
  { unique: true }
);

// Efficient class-wise attendance lookup
attendanceSchema.index({ class: 1, date: 1 });

const Attendance = mongoose.model("Attendance", attendanceSchema);

module.exports = Attendance;