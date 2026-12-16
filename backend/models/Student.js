const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    admissionNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },

    firstName: {
      type: String,
      required: true,
      trim: true
    },

    lastName: {
      type: String,
      required: true,
      trim: true
    },

    dateOfBirth: {
      type: Date
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"]
    },

    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true
    },

    parentName: {
      type: String,
      trim: true
    },

    parentPhone: {
      type: String,
      trim: true
    },

    address: {
      type: String,
      trim: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Search students by class efficiently
studentSchema.index({ class: 1 });

// Search by student name
studentSchema.index({ firstName: 1, lastName: 1 });

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;