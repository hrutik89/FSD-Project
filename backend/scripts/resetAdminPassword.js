require("dotenv").config();

const mongoose = require("mongoose");
const readline = require("readline");
const User = require("../models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function resetAdminPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const admin = await User.findOne({
      email: process.env.ADMIN_EMAIL.toLowerCase(),
      role: "admin"
    });

    if (!admin) {
      console.log("Admin account not found.");
      process.exit(1);
    }

    rl.question("Enter your new admin password: ", async (password) => {
      if (!password || password.length < 6) {
        console.log("Password must be at least 6 characters.");
        rl.close();
        await mongoose.disconnect();
        process.exit(1);
      }

      admin.password = password;
      await admin.save();

      console.log("Admin password reset successfully!");

      rl.close();
      await mongoose.disconnect();
      process.exit(0);
    });
  } catch (error) {
    console.error("Password reset failed:", error.message);
    rl.close();
    await mongoose.disconnect();
    process.exit(1);
  }
}

resetAdminPassword();