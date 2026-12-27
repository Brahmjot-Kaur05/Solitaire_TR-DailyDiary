const Product = require("../models/Product");
const Purchase = require("../models/Purchase");
const Sale = require("../models/Sale");

// Stock Report
const getStockReport = async (req, res) => {
    try {
        const products = await Product.find().sort({ name: 1 });

        const report = products.map((product) => ({
            _id: product._id,
            name: product.name,
            sku: product.sku,
            category: product.category,
            quantity: product.quantity,
            reorderLevel: product.reorderLevel,
            purchasePrice: product.purchasePrice,
            sellingPrice: product.sellingPrice,
            stockValue: product.quantity * product.purchasePrice,
            lowStock: product.quantity <= product.reorderLevel
        }));

        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch stock report",
            error: error.message
        });
    }
};

// Low Stock Report
const getLowStockReport = async (req, res) => {
    try {
        const products = await Product.find({
            $expr: {
                $lte: ["$quantity", "$reorderLevel"]
            }
        }).sort({ quantity: 1 });

        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch low stock report",
            error: error.message
        });
    }
};

// Purchase Report
const getPurchaseReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const filter = {};

        if (startDate || endDate) {
            filter.purchaseDate = {};

            if (startDate) {
                filter.purchaseDate.$gte = new Date(startDate);
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.purchaseDate.$lte = end;
            }
        }

        const purchases = await Purchase.find(filter)
            .populate("product", "name sku")
            .populate("supplier", "name")
            .sort({ purchaseDate: -1 });

        const totalAmount = purchases.reduce(
            (sum, purchase) => sum + purchase.totalAmount,
            0
        );

        const totalQuantity = purchases.reduce(
            (sum, purchase) => sum + purchase.quantity,
            0
        );

        res.status(200).json({
            totalRecords: purchases.length,
            totalQuantity,
            totalAmount,
            purchases
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch purchase report",
            error: error.message
        });
    }
};

// Sales Report
const getSalesReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const filter = {};

        if (startDate || endDate) {
            filter.saleDate = {};

            if (startDate) {
                filter.saleDate.$gte = new Date(startDate);
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.saleDate.$lte = end;
            }
        }

        const sales = await Sale.find(filter)
            .populate("product", "name sku")
            .sort({ saleDate: -1 });

        const totalAmount = sales.reduce(
            (sum, sale) => sum + sale.totalAmount,
            0
        );

        const totalQuantity = sales.reduce(
            (sum, sale) => sum + sale.quantity,
            0
        );

        res.status(200).json({
            totalRecords: sales.length,
            totalQuantity,
            totalAmount,
            sales
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch sales report",
            error: error.message
        });
    }
};

module.exports = {
    getStockReport,
    getLowStockReport,
    getPurchaseReport,
    getSalesReport
};
