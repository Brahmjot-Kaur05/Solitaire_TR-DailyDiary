const express = require("express");
const router = express.Router();

const {
    createChat,
    getChats,
    getChatById,
    deleteChat,
    addMessage
} = require("../controllers/chatController");

router.post("/", createChat);

router.get("/", getChats);

router.get("/:id", getChatById);

router.delete("/:id", deleteChat);

router.post("/:id/messages", addMessage);

module.exports = router;