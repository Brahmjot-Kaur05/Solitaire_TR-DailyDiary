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

const askPassword = () =>
    new Promise((resolve) => {
        process.stdout.write("Admin password : ");

        const stdin = process.stdin;
        let password = "";

        stdin.setRawMode(true);
        stdin.resume();
        stdin.setEncoding("utf8");

        const onData = (key) => {
            if (key === "\u0003") {
                process.stdout.write("\nCancelled.\n");
                stdin.setRawMode(false);
                stdin.pause();
                process.exit(1);
            }

            if (key === "\r" || key === "\n") {
                stdin.removeListener("data", onData);
                stdin.setRawMode(false);
                stdin.pause();
                process.stdout.write("\n");
                resolve(password);
            } else if (key === "\u007f" || key === "\b") {
                password = password.slice(0, -1);
            } else if (key >= " ") {
                password += key;
            }
        };

        stdin.on("data", onData);
    });

async function createAdmin() {
    try {
        await connectDB();

        const name = (await ask("Admin name: ")).trim();
        const email = (await ask("Admin email: ")).trim().toLowerCase();
        const password = await askPassword();

        if (!name || !email || password.length < 8) {
            throw new Error(
                "Name and email are required; password must be at least 8 characters."
            );
        }

        const existingAdmin = await User.findOne({ role: "admin" });

        if (existingAdmin) {
            throw new Error("An admin account already exists.");
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error("This email already belongs to an account.");
        }

        await User.create({
            name,
            email,
            password,
            role: "admin"
        });

        console.log("Admin account created successfully.");
    } catch (error) {
        console.error("Could not create admin:", error.message);
        process.exitCode = 1;
    } finally {
        rl.close();
        await require("mongoose").disconnect().catch(() => {});
    }
}

createAdmin();
