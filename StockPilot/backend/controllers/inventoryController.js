const Product = require("../models/Product");

const getInventorySummary = async (req, res) => {
    try {
        const products = await Product.find().sort({ name: 1 });

        const totalProducts = products.length;

        const lowStockProducts = products.filter(
            (product) =>
                Number(product.quantity) > 0 &&
                Number(product.quantity) <=
                    Number(product.reorderLevel ?? 10)
        );

        const outOfStockProducts = products.filter(
            (product) => Number(product.quantity) <= 0
        );

        const totalStockValue = products.reduce(
            (total, product) =>
                total +
                Number(product.quantity || 0) *
                    Number(product.sellingPrice || 0),
            0
        );

        res.status(200).json({
            success: true,
            summary: {
                totalProducts,
                lowStockCount: lowStockProducts.length,
                outOfStockCount: outOfStockProducts.length,
                totalStockValue
            },
            products
        });
    } catch (error) {
        console.error("Inventory summary error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch inventory summary"
        });
    }
};

module.exports = { getInventorySummary };
