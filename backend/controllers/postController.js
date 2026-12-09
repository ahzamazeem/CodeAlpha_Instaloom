const mongoose = require("mongoose");
const Post = require("../models/Post");
const { deleteCloudinaryImage, uploadImage } = require("../utils/cloudinary");

const populatedPost = (query) =>
  query
    .populate("author", "name username avatar role")
    .populate("comments.user", "name username avatar");

const listPosts = async (req, res, next) => {
  try {
    const posts = await populatedPost(
      Post.find().sort({ createdAt: -1 }).limit(100)
    );
    return res.json({ posts });
  } catch (error) {
    next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts are read-only and cannot publish posts." });
    }
    const content = String(req.body.content || "").trim();
    if (!content && !req.file) return res.status(400).json({ message: "Add text or a photo before sharing." });
    if (content.length > 500) return res.status(400).json({ message: "Posts can be up to 500 characters." });

    const uploaded = req.file ? await uploadImage(req.file) : null;
    try {
      const post = await Post.create({
        author: req.user._id,
        content,
        image: uploaded?.url || "",
        imagePublicId: uploaded?.publicId || ""
      });
      return res.status(201).json({ post: await populatedPost(Post.findById(post._id)) });
    } catch (error) {
      if (uploaded?.publicId) {
        try { await deleteCloudinaryImage(uploaded.publicId); } catch (cleanupError) {
          console.error("Cloudinary cleanup after failed post creation:", cleanupError.message);
        }
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

const toggleLike = async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts are read-only." });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    const alreadyLiked = post.likes.some((id) => id.equals(req.user._id));
    if (alreadyLiked) post.likes.pull(req.user._id);
    else post.likes.addToSet(req.user._id);
    await post.save();
    return res.json({ post: await populatedPost(Post.findById(post._id)) });
  } catch (error) {
    next(error);
  }
};

const addComment = async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts are read-only." });
    }
    const text = String(req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Write a comment first." });
    if (text.length > 500) return res.status(400).json({ message: "Comments can be up to 500 characters." });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    post.comments.push({ user: req.user._id, text });
    await post.save();
    return res.status(201).json({ post: await populatedPost(Post.findById(post._id)) });
  } catch (error) {
    next(error);
  }
};

const deletePost = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Post not found." });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    if (req.user.role === "admin" || post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only remove your own posts." });
    }
    const imagePublicId = post.imagePublicId;
    await post.deleteOne();
    if (imagePublicId) {
      try { await deleteCloudinaryImage(imagePublicId); } catch (error) {
        console.error("Cloudinary image cleanup failed:", error.message);
      }
    }
    return res.json({ message: "Post removed." });
  } catch (error) {
    next(error);
  }
};

const getPost = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Post not found." });
    const post = await populatedPost(Post.findById(req.params.id));
    if (!post) return res.status(404).json({ message: "Post not found." });
    return res.json({ post });
  } catch (error) { next(error); }
};
module.exports = { listPosts, createPost, toggleLike, addComment, deletePost, getPost };
