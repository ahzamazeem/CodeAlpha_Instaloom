const express = require("express");
const { adminOnly, protect } = require("../middleware/authMiddleware");
const { getStats, listPosts, listUsers } = require("../controllers/adminController");

const router = express.Router();
router.use(protect, adminOnly);
router.get("/stats", getStats);
router.get("/users", listUsers);
router.get("/posts", listPosts);

module.exports = router;
