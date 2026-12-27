const express = require("express");
const Item = require("../models/Item");
const protect = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() +
                path.extname(file.originalname)
        );
    }
});

const upload = multer({
    storage
});

router.post(
    "/",
    protect,
    upload.single("image"),
    async (req, res) => {
        try {
            const item = await Item.create({
                ...req.body,
                image: `/uploads/${req.file.filename}`,
                postedBy: req.user.id
            });

            res.status(201).json({
                message: "Item posted successfully",
                item
            });
        } catch (error) {
            res.status(500).json({
                message: "Failed to post item",
                error: error.message
            });
        }
    }
);

router.get("/", async (req, res) => {
    try {
        const items = await Item.find()
            .populate("postedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch items",
            error: error.message
        });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("postedBy", "name email");

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json(item);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch item",
            error: error.message
        });
    }
});

module.exports = router;