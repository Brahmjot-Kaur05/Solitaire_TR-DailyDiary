
const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        movementType: {
            type: String,
            enum: ["IN", "OUT"],
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        referenceType: {
            type: String,
            enum: ["Purchase", "Sale", "Adjustment"],
            required: true
        },

        referenceId: {
            type: mongoose.Schema.Types.ObjectId,
            required: function () {
                return this.referenceType !== "Adjustment";
            }
        },

        reason: {
            type: String,
            trim: true,
            default: ""
        },

        movementDate: {
            type: Date,
            required: true,
            default: Date.now
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("StockMovement", stockMovementSchema);
