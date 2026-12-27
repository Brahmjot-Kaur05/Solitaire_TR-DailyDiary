
const express = require("express");

const router = express.Router();

const {
    getInventorySummary
} = require("../controllers/inventoryController");

router.get("/", getInventorySummary);

module.exports = router;
