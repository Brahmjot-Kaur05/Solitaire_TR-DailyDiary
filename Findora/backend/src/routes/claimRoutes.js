
const express = require("express");
const router = express.Router();

const Claim = require("../models/Claim");
const Item = require("../models/Item");
const protect = require("../middleware/authMiddleware");

const getUserId = (user) =>
    user?._id || user?.id || user?.userId || null;

const getId = (value) => {
    if (!value) return null;
    return value._id ? String(value._id) : String(value);
};

// POST: Submit a claim
router.post("/", protect, async (req, res) => {
    try {
        const {
            item,
            message,
            foundOn,
            foundAt,
            additionalDetails,
            claimantContactNumber,
            collectionLocation,
            collectionNote
        } = req.body;

        const currentUserId = getUserId(req.user);

        if (!currentUserId) {
            return res.status(401).json({
                message: "User ID missing. Please log in again."
            });
        }

        if (!item) {
            return res.status(400).json({
                message: "Item ID is required"
            });
        }

        const existingItem = await Item.findById(item);

        if (!existingItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const userId = String(currentUserId);
        const itemOwnerId = getId(existingItem.postedBy);

        if (!itemOwnerId) {
            return res.status(400).json({
                message: "Item owner information is missing"
            });
        }

        if (itemOwnerId === userId) {
            return res.status(400).json({
                message: "You cannot claim your own item"
            });
        }

        if (existingItem.status !== "Active") {
            return res.status(400).json({
                message: "This item is no longer available for claims"
            });
        }

        const cleanedContact = String(
            claimantContactNumber || ""
        ).trim();

        if (!/^[0-9]{10}$/.test(cleanedContact)) {
            return res.status(400).json({
                message: "Enter a valid 10-digit contact number"
            });
        }

        let parsedFoundOn = null;
        let cleanedFoundAt = "";
        let cleanedAdditionalDetails = "";
        let cleanedMessage = "";
        let cleanedLocation = "";
        let cleanedNote = "";

        // LOST: Finder provides finding and collection details.
        if (existingItem.type === "Lost") {
            if (!foundOn || !String(foundAt || "").trim()) {
                return res.status(400).json({
                    message: "Found date and found location are required"
                });
            }

            const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
                String(foundOn)
            );

            if (!dateMatch) {
                return res.status(400).json({
                    message: "Enter a valid found date"
                });
            }

            const year = Number(dateMatch[1]);
            const month = Number(dateMatch[2]);
            const day = Number(dateMatch[3]);

            parsedFoundOn = new Date(year, month - 1, day);

            const validDate =
                parsedFoundOn.getFullYear() === year &&
                parsedFoundOn.getMonth() === month - 1 &&
                parsedFoundOn.getDate() === day;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (!validDate || parsedFoundOn > today) {
                return res.status(400).json({
                    message:
                        "Enter a valid found date that is not in the future"
                });
            }

            cleanedFoundAt = String(foundAt).trim();
            cleanedAdditionalDetails = String(
                additionalDetails || ""
            ).trim();
            cleanedLocation = String(
                collectionLocation || ""
            ).trim();
            cleanedNote = String(collectionNote || "").trim();

            if (!cleanedLocation) {
                return res.status(400).json({
                    message:
                        "Please provide where the owner can collect the item"
                });
            }
        }

        // FOUND: Claimant provides ownership verification.
        else if (existingItem.type === "Found") {
            cleanedMessage = String(message || "").trim();

            if (!cleanedMessage) {
                return res.status(400).json({
                    message:
                        "Please provide details to verify ownership"
                });
            }
        } else {
            return res.status(400).json({
                message: "Invalid item type"
            });
        }

        const existingClaim = await Claim.findOne({
            item,
            claimedBy: currentUserId,
            status: "Pending"
        });

        if (existingClaim) {
            return res.status(400).json({
                message:
                    "You already have a pending claim for this item"
            });
        }

        const claim = await Claim.create({
            item,
            claimedBy: currentUserId,
            message: cleanedMessage,
            foundOn: parsedFoundOn,
            foundAt: cleanedFoundAt,
            additionalDetails: cleanedAdditionalDetails,
            claimantContactNumber: cleanedContact,
            collectionLocation: cleanedLocation,
            collectionNote: cleanedNote,
            status: "Pending"
        });

        return res.status(201).json({
            message: "Claim submitted successfully",
            claim
        });
    } catch (error) {
        console.error("Submit claim error:", error);

        return res.status(500).json({
            message: "Server error while submitting claim"
        });
    }
});

// GET: Claims submitted by the user and received on their items.
router.get("/", protect, async (req, res) => {
    try {
        const currentUserId = getUserId(req.user);

        if (!currentUserId) {
            return res.status(401).json({
                message: "User ID missing. Please log in again."
            });
        }

        const userItems = await Item.find({
            postedBy: currentUserId
        }).select("_id");

        const itemIds = userItems.map((item) => item._id);

        const claims = await Claim.find({
            $or: [
                { claimedBy: currentUserId },
                { item: { $in: itemIds } }
            ]
        })
            .populate({
                path: "item",
                populate: {
                    path: "postedBy",
                    select: "name email"
                }
            })
            .populate("claimedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json(claims);
    } catch (error) {
        console.error("Get claims error:", error);

        return res.status(500).json({
            message: "Server error while fetching claims"
        });
    }
});

// PATCH: Accept or reject a claim.
router.patch("/:id", protect, async (req, res) => {
    try {
        const {
            status,
            collectionLocation,
            collectionNote,
            contactNumber
        } = req.body;

        const currentUserId = getUserId(req.user);

        if (!currentUserId) {
            return res.status(401).json({
                message: "User ID missing. Please log in again."
            });
        }

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Accepted or Rejected"
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        if (claim.status !== "Pending") {
            return res.status(400).json({
                message: "This claim has already been processed"
            });
        }

        const item = await Item.findById(claim.item);

        if (!item) {
            return res.status(404).json({
                message:
                    "Item associated with this claim was not found"
            });
        }

        const itemOwnerId = getId(item.postedBy);

        if (!itemOwnerId) {
            return res.status(400).json({
                message: "Item owner information is missing"
            });
        }

        if (itemOwnerId !== String(currentUserId)) {
            return res.status(403).json({
                message: "Only the item owner can update this claim"
            });
        }

        if (item.status !== "Active") {
            return res.status(400).json({
                message: "This item is no longer available for claims"
            });
        }

        if (status === "Rejected") {
            claim.status = "Rejected";
            await claim.save();
        } else {
            // LOST: Finder already supplied collection details.
            if (item.type === "Lost") {
                if (!String(claim.collectionLocation || "").trim()) {
                    return res.status(400).json({
                        message:
                            "The finder has not provided a collection location"
                    });
                }
            }

            // FOUND: Owner/poster supplies collection details.
            else if (item.type === "Found") {
                const cleanedLocation = String(
                    collectionLocation || ""
                ).trim();

                const cleanedNote = String(
                    collectionNote || ""
                ).trim();

                const cleanedOwnerContact = String(
                    contactNumber || ""
                ).trim();

                if (!cleanedLocation) {
                    return res.status(400).json({
                        message: "Collection location is required"
                    });
                }

                if (!/^[0-9]{10}$/.test(cleanedOwnerContact)) {
                    return res.status(400).json({
                        message:
                            "Enter a valid 10-digit contact number"
                    });
                }

                claim.collectionLocation = cleanedLocation;
                claim.collectionNote = cleanedNote;
                claim.contactNumber = cleanedOwnerContact;
            } else {
                return res.status(400).json({
                    message: "Invalid item type"
                });
            }

            claim.status = "Accepted";
            item.status = "Resolved";

            await claim.save();
            await item.save();

            // Reject other pending claims for this resolved item.
            await Claim.updateMany(
                {
                    item: item._id,
                    _id: { $ne: claim._id },
                    status: "Pending"
                },
                {
                    $set: { status: "Rejected" }
                }
            );
        }

        const updatedClaim = await Claim.findById(claim._id)
            .populate({
                path: "item",
                populate: {
                    path: "postedBy",
                    select: "name email"
                }
            })
            .populate("claimedBy", "name email");

        return res.status(200).json({
            message: `Claim ${status.toLowerCase()} successfully`,
            claim: updatedClaim
        });
    } catch (error) {
        console.error("Update claim error:", error);

        return res.status(500).json({
            message: "Server error while updating claim"
        });
    }
});

module.exports = router;
