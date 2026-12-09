const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getProfile, listUsers, toggleFollow, updateProfile, savedPosts, toggleSave, activity } = require("../controllers/userController");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();
router.get("/", listUsers);
router.get("/:id", getProfile);
router.use(protect);
router.patch("/me", upload.single("avatar"), updateProfile);
router.get("/me/saved", savedPosts);
router.put("/me/saved/:id", toggleSave);
router.get("/me/activity", activity);
router.put("/:id/follow", toggleFollow);

module.exports = router;
