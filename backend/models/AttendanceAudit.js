const mongoose=require("mongoose");
const schema=new mongoose.Schema({attendance:{type:mongoose.Schema.Types.ObjectId,ref:"Attendance"},student:{type:mongoose.Schema.Types.ObjectId,ref:"Student",required:true},class:{type:mongoose.Schema.Types.ObjectId,ref:"Class",required:true},date:{type:Date,required:true},oldStatus:{type:String},newStatus:{type:String,required:true},changedBy:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},reason:{type:String,trim:true,default:"Attendance correction"}},{timestamps:true});
module.exports=mongoose.model("AttendanceAudit",schema);
