const mongoose = require("mongoose");

const StockMovement = require("../models/StockMovement");
const Product = require("../models/Product");

// Get stock movement history
const getStockMovements = async (req, res) => {
    try {
        const movements = await StockMovement.find()
            .populate("product", "name sku")
            .sort({ movementDate: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: movements.length,
            movements
        });
    } catch (error) {
        console.error("Get stock movements error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch stock movement history"
        });
    }
};

// Create manual stock adjustment
const createStockAdjustment = async (req, res) => {
    const { product, movementType, quantity, reason, movementDate } = req.body;

    if (!mongoose.isValidObjectId(product)) {
        return res.status(400).json({
            success: false,
            message: "Valid product is required"
        });
    }

    if (!["IN", "OUT"].includes(movementType)) {
        return res.status(400).json({
            success: false,
            message: "Movement type must be IN or OUT"
        });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
            success: false,
            message: "Quantity must be a positive integer"
        });
    }

    if (typeof reason !== "string" || !reason.trim()) {
        return res.status(400).json({
            success: false,
            message: "Adjustment reason is required"
        });
    }

    if (
        movementDate !== undefined &&
        (
            typeof movementDate !== "string" ||
            !movementDate.trim() ||
            !Number.isFinite(Date.parse(movementDate))
        )
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid movement date"
        });
    }

    const session = await mongoose.startSession();

    try {
        let savedMovement;

        await session.withTransaction(async () => {
            let updatedProduct;

            if (movementType === "IN") {
                updatedProduct = await Product.findByIdAndUpdate(
                    product,
                    { $inc: { quantity } },
                    {
                        new: true,
                        session,
                        runValidators: true
                    }
                );
            } else {
                updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: product,
                        quantity: { $gte: quantity }
                    },
                    { $inc: { quantity: -quantity } },
                    {
                        new: true,
                        session,
                        runValidators: true
                    }
                );
            }

            if (!updatedProduct) {
                const productExists = await Product.exists({
                    _id: product
                }).session(session);

                if (!productExists) {
                    throw new Error("PRODUCT_NOT_FOUND");
                }

                throw new Error("INSUFFICIENT_STOCK");
            }

            const [movement] = await StockMovement.create(
                [
                    {
                        product,
                        movementType,
                        quantity,
                        referenceType: "Adjustment",
                        reason: reason.trim(),
                        movementDate: movementDate || new Date()
                    }
                ],
                { session }
            );

            savedMovement = movement;
        });

        return res.status(201).json({
            success: true,
            message: "Stock adjusted successfully",
            movement: savedMovement
        });
    } catch (error) {
        if (error.message === "PRODUCT_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        if (error.message === "INSUFFICIENT_STOCK") {
            return res.status(400).json({
                success: false,
                message: "Insufficient stock available"
            });
        }

        console.error("Create stock adjustment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to adjust stock"
        });
    } finally {
        await session.endSession();
    }
};

module.exports = {
    getStockMovements,
    createStockAdjustment
};
