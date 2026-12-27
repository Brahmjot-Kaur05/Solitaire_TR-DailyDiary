const express = require("express");
const router = express.Router();

const {
    askInventoryAssistant
} = require("../controllers/aiController");

router.post("/ask", askInventoryAssistant);

module.exports = router;