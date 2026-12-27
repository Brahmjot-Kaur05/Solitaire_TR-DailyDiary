require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const productRoutes = require("./routes/productRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const purchaseRoutes = require("./routes/purchaseRoutes");
const saleRoutes = require("./routes/saleRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const stockMovementRoutes = require("./routes/stockMovementRoutes");
const reportRoutes = require("./routes/reportRoutes");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");
const chatRoutes = require("./routes/chatRoutes");

const { protect } = require("./middleware/authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/products", protect, productRoutes);
app.use("/api/suppliers", protect, supplierRoutes);
app.use("/api/purchases", protect, purchaseRoutes);
app.use("/api/sales", protect, saleRoutes);
app.use("/api/inventory", protect, inventoryRoutes);
app.use("/api/stock-movements", protect, stockMovementRoutes);
app.use("/api/reports", protect, reportRoutes);
app.use("/api/ai", protect, aiRoutes);
app.use("/api/chats", protect, chatRoutes);

app.get("/", (req, res) => {
    res.send("ERP Inventory API is running");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();