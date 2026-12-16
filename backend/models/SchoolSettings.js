const mongoose=require("mongoose");
const schema=new mongoose.Schema({key:{type:String,unique:true,default:"school"}, attendance:{headmasterEdit:{type:Boolean,default:false},headmasterOverride:{type:Boolean,default:false},headmasterLock:{type:Boolean,default:false},teacherEditSubmitted:{type:Boolean,default:false}}},{timestamps:true});
module.exports=mongoose.model("SchoolSettings",schema);
