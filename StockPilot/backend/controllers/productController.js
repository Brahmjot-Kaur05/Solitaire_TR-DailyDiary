const Product = require("../models/Product");

const createProduct = async (req, res) => {
    try {
        const {
            name,
            sku,
            category,
            purchasePrice,
            sellingPrice,
            quantity,
            reorderLevel
        } = req.body;

        if (
            !name?.trim() ||
            !sku?.trim() ||
            !category?.trim()
        ) {
            return res.status(400).json({
                message: "Name, SKU and category are required."
            });
        }

        const numericValues = [
            purchasePrice,
            sellingPrice,
            quantity,
            reorderLevel
        ];

        if (
            numericValues.some(
                (value) =>
                    value !== undefined &&
                    value !== "" &&
                    !Number.isFinite(Number(value))
            )
        ) {
            return res.status(400).json({
                message: "Please provide valid numeric values."
            });
        }

        if (
            Number(purchasePrice) < 0 ||
            Number(sellingPrice) < 0 ||
            Number(quantity ?? 0) < 0 ||
            Number(reorderLevel ?? 10) < 0
        ) {
            return res.status(400).json({
                message: "Numeric values cannot be negative."
            });
        }

        if (Number(sellingPrice) < Number(purchasePrice)) {
            return res.status(400).json({
                message: "Selling price cannot be lower than purchase price."
            });
        }

        if (
            !Number.isInteger(Number(quantity ?? 0)) ||
            !Number.isInteger(Number(reorderLevel ?? 10))
        ) {
            return res.status(400).json({
                message: "Quantity and reorder level must be whole numbers."
            });
        }

        const existingProduct = await Product.findOne({
            sku: sku.trim()
        });

        if (existingProduct) {
            return res.status(409).json({
                message: "A product with this SKU already exists."
            });
        }

        const product = await Product.create({
            ...req.body,
            name: name.trim(),
            sku: sku.trim(),
            category: category.trim(),
            purchasePrice: Number(purchasePrice),
            sellingPrice: Number(sellingPrice),
            quantity: Number(quantity),
            reorderLevel: Number(reorderLevel)
        });

        return res.status(201).json({
            message: "Product created successfully",
            product
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "A product with this SKU already exists."
            });
        }

        return res.status(400).json({
            message: "Failed to create product",
            error: error.message
        });
    }
};

const getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({
            createdAt: -1
        });

        return res.status(200).json(products);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch products",
            error: error.message
        });
    }
};

const updateProduct = async (req, res) => {
    try {
        const {
            name,
            sku,
            category,
            purchasePrice,
            sellingPrice,
            quantity,
            reorderLevel
        } = req.body;

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        const updatedName = name ?? product.name;
        const updatedSKU = sku ?? product.sku;
        const updatedCategory = category ?? product.category;
        const updatedPurchasePrice =
            purchasePrice ?? product.purchasePrice;
        const updatedSellingPrice =
            sellingPrice ?? product.sellingPrice;
        const updatedQuantity = quantity ?? product.quantity;
        const updatedReorderLevel =
            reorderLevel ?? product.reorderLevel;

        if (
            typeof updatedName !== "string" ||
            !updatedName.trim() ||
            typeof updatedSKU !== "string" ||
            !updatedSKU.trim() ||
            typeof updatedCategory !== "string" ||
            !updatedCategory.trim()
        ) {
            return res.status(400).json({
                message: "Name, SKU and category cannot be empty."
            });
        }

        const numbers = [
            updatedPurchasePrice,
            updatedSellingPrice,
            updatedQuantity,
            updatedReorderLevel
        ];

        if (
            numbers.some(
                (value) =>
                    !Number.isFinite(Number(value))
            )
        ) {
            return res.status(400).json({
                message: "Please provide valid numeric values."
            });
        }

        if (
            Number(updatedPurchasePrice) < 0 ||
            Number(updatedSellingPrice) < 0 ||
            Number(updatedQuantity) < 0 ||
            Number(updatedReorderLevel) < 0
        ) {
            return res.status(400).json({
                message: "Numeric values cannot be negative."
            });
        }

        if (
            !Number.isInteger(Number(updatedQuantity)) ||
            !Number.isInteger(Number(updatedReorderLevel))
        ) {
            return res.status(400).json({
                message: "Quantity and reorder level must be whole numbers."
            });
        }

        if (
            Number(updatedSellingPrice) <
            Number(updatedPurchasePrice)
        ) {
            return res.status(400).json({
                message: "Selling price cannot be lower than purchase price."
            });
        }

        const duplicateSKU = await Product.findOne({
            sku: updatedSKU.trim(),
            _id: { $ne: product._id }
        });

        if (duplicateSKU) {
            return res.status(409).json({
                message: "A product with this SKU already exists."
            });
        }

        product.name = updatedName.trim();
        product.sku = updatedSKU.trim();
        product.category = updatedCategory.trim();
        product.purchasePrice = Number(updatedPurchasePrice);
        product.sellingPrice = Number(updatedSellingPrice);
        product.quantity = Number(updatedQuantity);
        product.reorderLevel = Number(updatedReorderLevel);

        await product.save();

        return res.status(200).json({
            message: "Product updated successfully.",
            product
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "A product with this SKU already exists."
            });
        }

        return res.status(400).json({
            message: "Failed to update product.",
            error: error.message
        });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        return res.status(200).json({
            message: "Product deleted successfully."
        });
    } catch (error) {
        return res.status(400).json({
            message: "Failed to delete product.",
            error: error.message
        });
    }
};

module.exports = {
    createProduct,
    getProducts,
    updateProduct,
    deleteProduct
};