require("dotenv").config();

const readline = require("readline");
const connectDB = require("../config/db");
const User = require("../models/User");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (question) =>
    new Promise((resolve) => rl.question(question, resolve));

const resetPassword = async () => {
    try {
        await connectDB();

        const email = (await ask("Enter admin email: "))
            .trim()
            .toLowerCase();

        const password = await ask("Enter new password (minimum 8 characters): ");

        if (password.length < 8) {
            console.log("Password must be at least 8 characters.");
            return;
        }

        const user = await User.findOne({ email });

        if (!user) {
            console.log("No account found with that email.");
            return;
        }

        if (user.role !== "admin") {
            console.log("This account is not an admin.");
            return;
        }

        user.password = password;
        await user.save();

        console.log("Admin password reset successfully!");
    } catch (error) {
        console.error("Password reset failed:", error.message);
    } finally {
        rl.close();
        process.exit();
    }
};

resetPassword();
