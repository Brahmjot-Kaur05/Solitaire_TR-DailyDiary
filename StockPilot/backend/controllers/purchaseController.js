const mongoose = require("mongoose");

const Purchase = require("../models/Purchase");
const Product = require("../models/Product");
const Supplier = require("../models/Supplier");
const StockMovement = require("../models/StockMovement");

// Create a new purchase
const createPurchase = async (req, res) => {
    const { supplier, product, quantity, purchasePrice, purchaseDate } = req.body;

    if (!supplier || !product || !mongoose.isValidObjectId(supplier) || !mongoose.isValidObjectId(product)) {
        return res.status(400).json({
            message: "Valid supplier and product are required"
        });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
            message: "Quantity must be a positive integer"
        });
    }

    if (
        purchasePrice === undefined ||
        purchasePrice === null ||
        purchasePrice === "" ||
        !Number.isFinite(Number(purchasePrice)) ||
        Number(purchasePrice) < 0
    ) {
        return res.status(400).json({
            message: "Purchase price must be a valid non-negative number"
        });
    }

    if (
        purchaseDate !== undefined &&
        (typeof purchaseDate !== "string" ||
            purchaseDate.trim() === "" ||
            !Number.isFinite(Date.parse(purchaseDate)))
    ) {
        return res.status(400).json({
            message: "Please provide a valid purchase date"
        });
    }

    const price = Number(purchasePrice);
    const totalAmount = Number((quantity * price).toFixed(2));

    const session = await mongoose.startSession();

    try {
        let savedPurchase;

        await session.withTransaction(async () => {
            const activeSupplier = await Supplier.findOne({
                _id: supplier,
                status: "Active"
            }).session(session);

            if (!activeSupplier) {
                throw new Error("ACTIVE_SUPPLIER_NOT_FOUND");
            }

            const existingProduct = await Product.findById(product).session(session);

            if (!existingProduct) {
                throw new Error("PRODUCT_NOT_FOUND");
            }

            const purchase = new Purchase({
                supplier,
                product,
                quantity,
                purchasePrice: price,
                totalAmount,
                ...(purchaseDate ? { purchaseDate } : {})
            });

            await purchase.save({ session });

            await Product.updateOne(
                { _id: product },
                { $inc: { quantity } },
                { session, runValidators: true }
            );

            
            await StockMovement.create(
                [
                    {
                        product,
                        movementType: "IN",
                        quantity,
                        referenceType: "Purchase",
                        referenceId: purchase._id,
                        movementDate: purchase.purchaseDate
                    }
                ],
                { session }
            );

            savedPurchase = purchase;
        });

        return res.status(201).json({
            message: "Purchase created and stock updated successfully",
            purchase: savedPurchase
        });
    } catch (error) {
        if (error.message === "ACTIVE_SUPPLIER_NOT_FOUND") {
            return res.status(400).json({
                message: "Supplier not found or is inactive"
            });
        }

        if (error.message === "PRODUCT_NOT_FOUND") {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        console.error("Create purchase error:", error);

        return res.status(500).json({
            message: "Failed to create purchase"
        });
    } finally {
        await session.endSession();
    }
};

// Get all purchases
const getPurchases = async (req, res) => {
    try {
        const purchases = await Purchase.find()
            .populate("supplier", "companyName contactPerson")
            .populate("product", "name sku")
            .sort({ createdAt: -1 });

        return res.status(200).json(purchases);
    } catch (error) {
        console.error("Get purchases error:", error);

        return res.status(500).json({
            message: "Failed to fetch purchases"
        });
    }
};

module.exports = {
    createPurchase,
    getPurchases
};
