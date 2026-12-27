
const express = require("express");
const router = express.Router();

const {
    getStockReport,
    getLowStockReport,
    getPurchaseReport,
    getSalesReport
} = require("../controllers/reportController");

router.get("/stock", getStockReport);
router.get("/low-stock", getLowStockReport);
router.get("/purchases", getPurchaseReport);
router.get("/sales", getSalesReport);

module.exports = router;
