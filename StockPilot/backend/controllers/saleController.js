const mongoose = require("mongoose");

const Sale = require("../models/Sale");
const Product = require("../models/Product");
const StockMovement = require("../models/StockMovement");

// Create a new sale
const createSale = async (req, res) => {
    const { product, quantity, saleDate } = req.body;

    if (!mongoose.isValidObjectId(product)) {
        return res.status(400).json({
            message: "Valid product is required"
        });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
            message: "Quantity must be a positive integer"
        });
    }

    if (
        saleDate !== undefined &&
        (typeof saleDate !== "string" ||
            saleDate.trim() === "" ||
            !Number.isFinite(Date.parse(saleDate)))
    ) {
        return res.status(400).json({
            message: "Please provide a valid sale date"
        });
    }

    const session = await mongoose.startSession();

    try {
        let savedSale;

        await session.withTransaction(async () => {
            const existingProduct = await Product.findById(product).session(session);

            if (!existingProduct) {
                throw new Error("PRODUCT_NOT_FOUND");
            }

            // Check available stock and reduce it safely
            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: product,
                    quantity: { $gte: quantity }
                },
                {
                    $inc: { quantity: -quantity }
                },
                {
                    new: true,
                    session,
                    runValidators: true
                }
            );

            if (!updatedProduct) {
                throw new Error("INSUFFICIENT_STOCK");
            }

            // Use the product's current selling price
            const sellingPrice = updatedProduct.sellingPrice;
            const totalAmount = Number(
                (quantity * sellingPrice).toFixed(2)
            );

            const sale = new Sale({
                product,
                quantity,
                sellingPrice,
                totalAmount,
                ...(saleDate ? { saleDate } : {})
            });

            
            await sale.save({ session });

            await StockMovement.create(
                [
                    {
                        product,
                        movementType: "OUT",
                        quantity,
                        referenceType: "Sale",
                        referenceId: sale._id,
                        movementDate: sale.saleDate
                    }
                ],
                { session }
            );

            savedSale = sale;
            
        });

        return res.status(201).json({
            message: "Sale created and stock updated successfully",
            sale: savedSale
        });
    } catch (error) {
        if (error.message === "PRODUCT_NOT_FOUND") {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (error.message === "INSUFFICIENT_STOCK") {
            return res.status(400).json({
                message: "Insufficient stock available"
            });
        }

        console.error("Create sale error:", error);

        return res.status(500).json({
            message: "Failed to create sale"
        });
    } finally {
        await session.endSession();
    }
};

// Get all sales
const getSales = async (req, res) => {
    try {
        const sales = await Sale.find()
            .populate("product", "name sku sellingPrice")
            .sort({ createdAt: -1 });

        return res.status(200).json(sales);
    } catch (error) {
        console.error("Get sales error:", error);

        return res.status(500).json({
            message: "Failed to fetch sales"
        });
    }
};

module.exports = {
    createSale,
    getSales
};
