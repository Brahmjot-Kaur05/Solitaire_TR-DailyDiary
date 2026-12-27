const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Item = require("../models/Item");
const Claim = require("../models/Claim");

const router = express.Router();

const verifyAdmin = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Admin authentication required"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required"
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

router.post("/login", (req, res) => {
    const { adminId, password } = req.body;

    if (
        adminId !== process.env.ADMIN_ID ||
        password !== process.env.ADMIN_PASSWORD
    ) {
        return res.status(400).json({
            message: "Invalid admin ID or password"
        });
    }

    const token = jwt.sign(
        {
            id: "admin",
            role: "admin"
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d"
        }
    );

    res.status(200).json({
        message: "Admin login successful",
        token,
        admin: {
            id: "admin",
            role: "admin"
        }
    });
});

router.get("/users", verifyAdmin, async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
});

router.get("/items", verifyAdmin, async (req, res) => {
    try {
        const items = await Item.find()
            .populate("postedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch items"
        });
    }
});

router.delete("/items/:id", verifyAdmin, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        await Claim.deleteMany({
            item: req.params.id
        });

        await Item.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Item and related claims deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete item"
        });
    }
});

router.get("/claims", verifyAdmin, async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .populate("claimedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(claims);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch claims"
        });
    }
});

module.exports = router;