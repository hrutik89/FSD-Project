const express=require("express");
const router=express.Router();
const {getSettings,updateSettings}=require("../controllers/settingsController");
const {authorize}=require("../middleware/authMiddleware");
router.get("/attendance",authorize("admin","headmaster"),getSettings);
router.put("/attendance",authorize("admin"),updateSettings);
module.exports=router;
