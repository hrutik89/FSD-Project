const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true}, email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  password:{type:String,required:true,minlength:8}, role:{type:String,enum:["admin","teacher","headmaster"],default:"teacher"},
  isActive:{type:Boolean,default:true}, approved:{type:Boolean,default:true}, rejected:{type:Boolean,default:false}, mustChangePassword:{type:Boolean,default:false},
  phone:{type:String,trim:true}, teacherId:{type:String,trim:true}
},{timestamps:true});
userSchema.pre("save",async function(){if(this.isModified("password")){const salt=await bcrypt.genSalt(10);this.password=await bcrypt.hash(this.password,salt);}});
userSchema.methods.comparePassword=function(p){return bcrypt.compare(p,this.password);};
module.exports=mongoose.model("User",userSchema);
