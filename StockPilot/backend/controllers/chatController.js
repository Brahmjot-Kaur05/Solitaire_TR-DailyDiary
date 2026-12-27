const Chat = require("../models/Chat");

// Create a new chat
const createChat = async (req, res) => {
    try {
        const chat = await Chat.create({
            user: req.user._id,
            title: "New Chat",
            messages: []
        });

        return res.status(201).json({
            success: true,
            chat
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to create chat"
        });
    }
};


// Get all chats of logged-in user
const getChats = async (req, res) => {
    try {
        const chats = await Chat.find({
            user: req.user._id
        })
            .select("title createdAt updatedAt")
            .sort({ updatedAt: -1 });

        return res.status(200).json({
            success: true,
            chats
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch chats"
        });
    }
};


// Get messages of a particular chat
const getChatById = async (req, res) => {
    try {
        const chat = await Chat.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found"
            });
        }

        return res.status(200).json({
            success: true,
            chat
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch chat"
        });
    }
};


// Delete a chat
const deleteChat = async (req, res) => {
    try {
        const chat = await Chat.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Chat deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to delete chat"
        });
    }
};

const addMessage = async (req, res) => {
    try {
        const { message } = req.body;

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message is required"
            });
        }

        const chat = await Chat.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found"
            });
        }

        // Save user's message
        chat.messages.push({
            role: "user",
            content: message.trim()
        });

        await chat.save();

        return res.status(200).json({
            success: true,
            message: "Message saved successfully",
            chat
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to save message"
        });
    }
};

module.exports = {
    createChat,
    getChats,
    getChatById,
    deleteChat,
    addMessage
};
