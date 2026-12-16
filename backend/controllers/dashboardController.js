
const Student = require("../models/Student");
const SchoolClass = require("../models/Class");
const User = require("../models/User");
const Attendance = require("../models/Attendance");

const getDashboardStats = async (req, res) => {
  try {
    const teacherClasses = req.user.role === "teacher" ? await SchoolClass.find({ classTeacher: req.user._id }).select("_id") : null;
    const classIds = teacherClasses?.map(c => c._id);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

    const [
      totalStudents,
      totalClasses,
      totalStaff,
      todayRecords,
      attendanceByStatus
    ] = await Promise.all([
      Student.countDocuments({ isActive: true, ...(classIds ? { class: { $in: classIds } } : {}) }),
      classIds ? classIds.length : SchoolClass.countDocuments(),
      req.user.role === "teacher" ? 0 : User.countDocuments({
        role: { $in: ["teacher", "headmaster"] },
        isActive: true
      }),
      Attendance.countDocuments({
        date: { $gte: today, $lt: tomorrow }, ...(classIds ? { class: { $in: classIds } } : {})
      }),
      Attendance.aggregate([
        { $match: { date: { $gte: today, $lt: tomorrow }, ...(classIds ? { class: { $in: classIds } } : {}) } },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ])
    ]);

    const counts = {
      Present: 0,
      Absent: 0,
      Late: 0,
      Excused: 0
    };

    attendanceByStatus.forEach(item => {
      counts[item._id] = item.count;
    });

    const attendanceRate = todayRecords
      ? Number(((counts.Present / todayRecords) * 100).toFixed(1))
      : 0;

    return res.status(200).json({
      success: true,
      date: today.toISOString().slice(0, 10),
      stats: {
        totalStudents,
        totalClasses,
        totalStaff,
        attendanceToday: todayRecords,
        presentToday: counts.Present,
        absentToday: counts.Absent,
        lateToday: counts.Late,
        excusedToday: counts.Excused,
        attendanceRate
      }
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics"
    });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const teacherClasses = req.user.role === "teacher" ? await SchoolClass.find({ classTeacher: req.user._id }).select("_id") : null;
    const classIds = teacherClasses?.map(c => c._id);
    const { startDate, endDate } = req.query;

    const match = classIds ? { class: { $in: classIds } } : {};

    if (startDate || endDate) {
      match.date = {};

      if (startDate) {
        const start = new Date(`${startDate}T00:00:00.000Z`);

        if (isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date"
          });
        }

        match.date.$gte = start;
      }

      if (endDate) {
        const end = new Date(`${endDate}T00:00:00.000Z`);

        if (isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date"
          });
        }

        end.setUTCDate(end.getUTCDate() + 1);
        match.date.$lt = end;
      }
    }

    const [
      overall,
      daily,
      studentStats,
      classStats
    ] = await Promise.all([
      Attendance.aggregate([
        { $match: match },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ]),

      Attendance.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$date",
                timezone: "UTC"
              }
            },
            Present: {
              $sum: {
                $cond: [{ $eq: ["$status", "Present"] }, 1, 0]
              }
            },
            Absent: {
              $sum: {
                $cond: [{ $eq: ["$status", "Absent"] }, 1, 0]
              }
            },
            Late: {
              $sum: {
                $cond: [{ $eq: ["$status", "Late"] }, 1, 0]
              }
            },
            Excused: {
              $sum: {
                $cond: [{ $eq: ["$status", "Excused"] }, 1, 0]
              }
            },
            total: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      Attendance.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              student: "$student",
              class: "$class"
            },
            Present: {
              $sum: {
                $cond: [{ $eq: ["$status", "Present"] }, 1, 0]
              }
            },
            Absent: {
              $sum: {
                $cond: [{ $eq: ["$status", "Absent"] }, 1, 0]
              }
            },
            Late: {
              $sum: {
                $cond: [{ $eq: ["$status", "Late"] }, 1, 0]
              }
            },
            Excused: {
              $sum: {
                $cond: [{ $eq: ["$status", "Excused"] }, 1, 0]
              }
            },
            total: { $sum: 1 }
          }
        },
        {
          $lookup: {
            from: "students",
            localField: "_id.student",
            foreignField: "_id",
            as: "studentInfo"
          }
        },
        {
          $lookup: {
            from: "classes",
            localField: "_id.class",
            foreignField: "_id",
            as: "classInfo"
          }
        },
        {
          $project: {
            studentId: "$_id.student",
            classId: "$_id.class",
            studentInfo: { $arrayElemAt: ["$studentInfo", 0] },
            classInfo: { $arrayElemAt: ["$classInfo", 0] },
            Present: 1,
            Absent: 1,
            Late: 1,
            Excused: 1,
            total: 1
          }
        },
        { $sort: { Absent: -1, Present: 1 } }
      ]),

      Attendance.aggregate([
        { $match: match },
        {
          $group: {
            _id: "$class",
            Present: {
              $sum: {
                $cond: [{ $eq: ["$status", "Present"] }, 1, 0]
              }
            },
            Absent: {
              $sum: {
                $cond: [{ $eq: ["$status", "Absent"] }, 1, 0]
              }
            },
            Late: {
              $sum: {
                $cond: [{ $eq: ["$status", "Late"] }, 1, 0]
              }
            },
            Excused: {
              $sum: {
                $cond: [{ $eq: ["$status", "Excused"] }, 1, 0]
              }
            },
            total: { $sum: 1 }
          }
        },
        {
          $lookup: {
            from: "classes",
            localField: "_id",
            foreignField: "_id",
            as: "classInfo"
          }
        },
        {
          $project: {
            classId: "$_id",
            classInfo: { $arrayElemAt: ["$classInfo", 0] },
            Present: 1,
            Absent: 1,
            Late: 1,
            Excused: 1,
            total: 1
          }
        },
        { $sort: { Absent: -1 } }
      ])
    ]);

    const counts = {
      Present: 0,
      Absent: 0,
      Late: 0,
      Excused: 0
    };

    overall.forEach(item => {
      counts[item._id] = item.count;
    });

    const totalRecords = Object.values(counts).reduce(
      (sum, value) => sum + value,
      0
    );

    const attendanceRate = totalRecords
      ? Number(((counts.Present / totalRecords) * 100).toFixed(1))
      : 0;

    const formatStudent = item => {
      const student = item.studentInfo || {};
      const classInfo = item.classInfo || {};

      const studentName =
        student.name ||
        [student.firstName, student.lastName].filter(Boolean).join(" ") ||
        student.fullName ||
        "Unknown Student";

      const className =
        classInfo.name ||
        classInfo.className ||
        classInfo.title ||
        "Unknown Class";

      return {
        studentId: item.studentId,
        name: studentName,
        className,
        present: item.Present,
        absent: item.Absent,
        late: item.Late,
        excused: item.Excused,
        total: item.total,
        percentage: item.total
          ? Number(((item.Present / item.total) * 100).toFixed(1))
          : 0
      };
    };

    const formatClass = item => {
      const classInfo = item.classInfo || {};

      return {
        classId: item.classId,
        name:
          classInfo.name ||
          classInfo.className ||
          classInfo.title ||
          "Unknown Class",
        present: item.Present,
        absent: item.Absent,
        late: item.Late,
        excused: item.Excused,
        total: item.total,
        percentage: item.total
          ? Number(((item.Present / item.total) * 100).toFixed(1))
          : 0
      };
    };

    return res.status(200).json({
      success: true,
      filters: {
        startDate: startDate || null,
        endDate: endDate || null
      },
      summary: {
        totalRecords,
        present: counts.Present,
        absent: counts.Absent,
        late: counts.Late,
        excused: counts.Excused,
        attendanceRate
      },
      daily,
      students: studentStats.map(formatStudent),
      classes: classStats.map(formatClass)
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load analytics"
    });
  }
};

module.exports = {
  getDashboardStats,
  getAnalytics
};
