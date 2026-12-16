const mongoose = require("mongoose");

const classSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
      trim: true
    },

    section: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },

    academicYear: {
      type: String,
      required: true
    },

    classTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    capacity: {
      type: Number,
      default: 50,
      min: 1
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate class-section combinations in the same academic year
classSchema.index(
  { className: 1, section: 1, academicYear: 1 },
  { unique: true }
);

const SchoolClass = mongoose.model("Class", classSchema);

module.exports = SchoolClass;