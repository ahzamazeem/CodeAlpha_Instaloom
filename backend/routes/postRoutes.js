const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  addComment,
  createPost,
  deletePost,
  listPosts,
  getPost,
  toggleLike
} = require("../controllers/postController");

const router = express.Router();
router.get("/", listPosts);
router.get("/:id", getPost);
router.use(protect);
router.post("/", upload.single("image"), createPost);
router.put("/:id/like", toggleLike);
router.post("/:id/comment", addComment);
router.delete("/:id", deletePost);

module.exports = router;
