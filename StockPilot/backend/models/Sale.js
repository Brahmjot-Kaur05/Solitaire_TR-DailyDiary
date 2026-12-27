
const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        sellingPrice: {
            type: Number,
            required: true,
            min: 0
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },
        saleDate: {
            type: Date,
            default: Date.now,
            required: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Sale", saleSchema);
