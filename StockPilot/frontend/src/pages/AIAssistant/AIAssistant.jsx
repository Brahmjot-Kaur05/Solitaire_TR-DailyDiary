import { useState, useEffect } from "react";
import api from "../../api/axios";
import styles from "./AIAssistant.module.css";

const AIAssistant = () => {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);

    const [openMenuChat, setOpenMenuChat] = useState(null);
    const [deleteChatId, setDeleteChatId] = useState(null);

    // Fetch all saved chats
    const fetchChats = async () => {
        try {
            const response = await api.get("/chats");
            setChats(response.data.chats || []);
        } catch (error) {
            console.error("Unable to fetch chats:", error);
        }
    };

    useEffect(() => {
        fetchChats();
    }, []);

    // Create a new chat
    const handleNewChat = async () => {
        if (loading) return;

        try {
            const response = await api.post("/chats");

            const newChat = response.data.chat;

            setChats((prev) => [newChat, ...prev]);
            setActiveChat(newChat._id);
            setMessages([]);
            setQuestion("");
            setOpenMenuChat(null);

        } catch (error) {
            console.error("Unable to create chat:", error);
        }
    };

    // Open an existing chat
    const handleSelectChat = async (chatId) => {
        if (loading) return;

        try {
            const response = await api.get(`/chats/${chatId}`);

            const selectedChat = response.data.chat;

            setActiveChat(selectedChat._id);

            setMessages(
                (selectedChat.messages || []).map((message) => ({
                    type: message.role === "user" ? "user" : "ai",
                    text: message.content
                }))
            );

            setQuestion("");
            setOpenMenuChat(null);

        } catch (error) {
            console.error("Unable to open chat:", error);
        }
    };

    // Open delete confirmation
    const handleDeleteChat = (chatId) => {
        if (loading) return;

        setDeleteChatId(chatId);
        setOpenMenuChat(null);
    };

    // Confirm deletion
    const confirmDeleteChat = async () => {
        if (!deleteChatId) return;

        try {
            await api.delete(`/chats/${deleteChatId}`);

            setChats((prev) =>
                prev.filter((chat) => chat._id !== deleteChatId)
            );

            if (activeChat === deleteChatId) {
                setActiveChat(null);
                setMessages([]);
                setQuestion("");
            }

            setDeleteChatId(null);

        } catch (error) {
            console.error("Unable to delete chat:", error);
        }
    };

    // Send question to AI
    const handleAsk = async (e) => {
        e.preventDefault();

        if (!question.trim() || loading) return;

        if (!activeChat) {
            alert("Please start a new chat first.");
            return;
        }

        const userQuestion = question.trim();
        const currentChatId = activeChat;

        // Show user message immediately
        setMessages((prev) => [
            ...prev,
            {
                type: "user",
                text: userQuestion
            }
        ]);

        setQuestion("");
        setLoading(true);

        try {
            const response = await api.post("/ai/ask", {
                chatId: currentChatId,
                question: userQuestion
            });

            // Add AI response
            setMessages((prev) => [
                ...prev,
                {
                    type: "ai",
                    text: response.data.answer
                }
            ]);

            await fetchChats();

        } catch (error) {
            console.error("AI Assistant Error:", error);

            // Keep user's message and show error
            setMessages((prev) => [
                ...prev,
                {
                    type: "ai",
                    text:
                        error.response?.data?.message ||
                        "Unable to get AI response. Please try again."
                }
            ]);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>

            <div className={styles.header}>
                <div>
                    <h1>AI Inventory Assistant</h1>
                    <p>Ask questions about your inventory</p>
                </div>

                <span className={styles.status}>
                    AI Assistant
                </span>
            </div>

            <div className={styles.chatLayout}>

                {/* Chat History Sidebar */}
                <div className={styles.chatSidebar}>

                    <button
                        type="button"
                        onClick={handleNewChat}
                        disabled={loading}
                        className={styles.newChatButton}
                    >
                        + New Chat
                    </button>

                    <h3>Chat History</h3>

                    <div className={styles.chatList}>

                        {chats.map((chat) => (
                            <div
                                key={chat._id}
                                className={
                                    activeChat === chat._id
                                        ? styles.activeChatItem
                                        : styles.chatItem
                                }
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleSelectChat(chat._id)
                                    }
                                    className={styles.chatTitle}
                                    disabled={loading}
                                >
                                    {chat.title}
                                </button>

                                <div className={styles.chatMenuWrapper}>

                                    <button
                                        type="button"
                                        className={styles.menuButton}
                                        disabled={loading}
                                        onClick={() =>
                                            setOpenMenuChat(
                                                openMenuChat === chat._id
                                                    ? null
                                                    : chat._id
                                            )
                                        }
                                        title="Chat options"
                                    >
                                        ⋯
                                    </button>

                                    {openMenuChat === chat._id && (
                                        <div className={styles.chatMenu}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteChat(chat._id)
                                                }
                                            >
                                                <span>Delete Chat</span>
                                                <span>⌫</span>
                                            </button>
                                        </div>
                                    )}

                                </div>
                            </div>
                        ))}

                        {chats.length === 0 && (
                            <p>No previous chats</p>
                        )}

                    </div>
                </div>

                {/* Main Chat Area */}
                <div className={styles.chatMain}>

                    <div className={styles.chatBox}>

                        {messages.length === 0 && (
                            <div className={styles.welcome}>
                                <h2>How can I help you?</h2>

                                <p>
                                    Ask me about products, suppliers,
                                    purchases, sales and inventory.
                                </p>
                            </div>
                        )}

                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={
                                    message.type === "user"
                                        ? styles.userMessage
                                        : styles.aiMessage
                                }
                            >
                                <span>
                                    {message.type === "user"
                                        ? "You"
                                        : "AI Assistant"}
                                </span>

                                <p>{message.text}</p>
                            </div>
                        ))}

                        {loading && (
                            <div className={styles.aiMessage}>
                                <span>AI Assistant</span>
                                <p>Thinking...</p>
                            </div>
                        )}

                    </div>

                    {/* Message Input */}
                    <form
                        className={styles.inputArea}
                        onSubmit={handleAsk}
                    >
                        <input
                            type="text"
                            placeholder={
                                activeChat
                                    ? "Ask something about your inventory..."
                                    : "Start a new chat first..."
                            }
                            value={question}
                            onChange={(e) =>
                                setQuestion(e.target.value)
                            }
                            disabled={loading || !activeChat}
                        />

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                !question.trim() ||
                                !activeChat
                            }
                        >
                            {loading ? "Please wait..." : "Send"}
                        </button>
                    </form>

                </div>
            </div>

            {/* Delete Confirmation Popup */}
            {deleteChatId && (
                <div
                    className={styles.modalOverlay}
                    onClick={() => setDeleteChatId(null)}
                >
                    <div
                        className={styles.deleteModal}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3>Delete Chat?</h3>

                        <p>
                            Are you sure you want to delete this
                            conversation? This action cannot be undone.
                        </p>

                        <div className={styles.modalActions}>

                            <button
                                type="button"
                                className={styles.cancelButton}
                                onClick={() => setDeleteChatId(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className={styles.confirmDeleteButton}
                                onClick={confirmDeleteChat}
                            >
                                Delete
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default AIAssistant;
