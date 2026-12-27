const express = require("express");
const router = express.Router();

const {
    getStockMovements,
    createStockAdjustment
} = require("../controllers/stockMovementController");

// Get stock movement history
router.get("/", getStockMovements);

// Create manual Stock IN / OUT adjustment
router.post("/adjustment", createStockAdjustment);

module.exports = router;
