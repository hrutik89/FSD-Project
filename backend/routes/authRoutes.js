const express=require("express");
const router=express.Router();
const {login,registerTeacher,changePassword}=require("../controllers/authController");
const {protect}=require("../middleware/authMiddleware");
router.post("/login",login);
router.post("/register-teacher",registerTeacher);
router.post("/change-password",protect,changePassword);
module.exports=router;
