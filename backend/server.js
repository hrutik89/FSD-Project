require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const classRoutes = require("./routes/classRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const { protect } = require("./middleware/authMiddleware");

const app = express();
app.disable("x-powered-by");
app.use(helmet());
const allowedOrigins = (process.env.FRONTEND_URL || ["http://localhost:5173","https://fsd-project-sable.vercel.app"]).split(",").map(x => x.trim());
app.use(cors({ origin: (origin, callback) => !origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== "production" ? callback(null, true) : callback(new Error("Origin not allowed")), credentials: true }));
app.use(express.json({ limit: "1mb" }));

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { success: false, message: "Too many login attempts. Please try again later." } });
app.use("/api/auth", loginLimiter, authRoutes);
app.use("/api/users", protect, userRoutes);
app.use("/api/settings", protect, settingsRoutes);
app.use("/api/students", protect, studentRoutes);
app.use("/api/classes", protect, classRoutes);
app.use("/api/attendance", protect, attendanceRoutes);
app.use("/api/dashboard", protect, dashboardRoutes);
app.use("/api/teachers", protect, teacherRoutes);
app.get("/", (_req, res) => res.json({ message: "SmartAttend Rural API is running", status: "success" }));
app.get("/api/health", (_req, res) => res.json({ status: "healthy", application: "SmartAttend Rural", timestamp: new Date() }));
app.use((_req, res) => res.status(404).json({ success: false, message: "API route not found" }));
app.use((error, _req, res, _next) => { if (error instanceof SyntaxError && error.status === 400 && "body" in error) return res.status(400).json({ success: false, message: "Invalid JSON request body" }); console.error("Unhandled server error:", error.message); return res.status(500).json({ success: false, message: "Something went wrong. Please try again." }); });
const PORT = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || String(process.env.JWT_SECRET).length < 32) { console.error("JWT_SECRET must be set to a random value of at least 32 characters in backend/.env"); process.exit(1); }
connectDB().then(() => app.listen(PORT, () => console.log(`SmartAttend backend running on port ${PORT}`))).catch(err => { console.error("Startup failed:", err.message); process.exit(1); });
