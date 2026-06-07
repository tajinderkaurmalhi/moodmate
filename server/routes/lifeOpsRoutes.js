const express = require("express");
const { generateLifeOpsPlan } = require("../controllers/lifeOpsController");

const router = express.Router();

router.post("/generate", generateLifeOpsPlan);

module.exports = router;
