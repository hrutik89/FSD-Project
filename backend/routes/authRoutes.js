const express=require("express");
const router=express.Router();
const {login,registerTeacher,changePassword}=require("../controllers/authController");
const {protect}=require("../middleware/authMiddleware");
router.post("https://fsd-project-lj86.onrender.com/api/auth/login",login);
router.post("https://fsd-project-lj86.onrender.com/api/auth/register-teacher",registerTeacher);
router.post("https://fsd-project-lj86.onrender.com/api/auth/change-password",protect,changePassword);
module.exports=router;
