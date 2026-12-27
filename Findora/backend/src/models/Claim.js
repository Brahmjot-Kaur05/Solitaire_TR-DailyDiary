
const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema(
    {
        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Item",
            required: true
        },

        claimedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        message: {
            type: String,
            default: ""
        },

        foundOn: {
            type: Date,
            default: null
        },

        foundAt: {
            type: String,
            default: ""
        },

        additionalDetails: {
            type: String,
            default: ""
        },

        claimantContactNumber: {
            type: String,
            default: ""
        },

        contactNumber: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["Pending", "Accepted", "Rejected"],
            default: "Pending"
        },

        collectionLocation: {
            type: String,
            default: ""
        },

        collectionNote: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const Claim = mongoose.model("Claim", claimSchema);

module.exports = Claim;
