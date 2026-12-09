const mongoose = require("mongoose");
const Post = require("../models/Post");
const User = require("../models/User");
const { uploadImage, deleteCloudinaryImage } = require("../utils/cloudinary");

const listUsers = async (req, res, next) => {
  try {
    const filter = req.user ? { _id: { $ne: req.user._id } } : {};
    const users = await User.find(filter)
      .select("name username avatar bio role followers following")
      .sort({ createdAt: -1 })
      .limit(60);
    return res.json({ users });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Profile not found." });
    }
    const user = await User.findById(req.params.id)
      .select("name username avatar bio role followers following createdAt");
    if (!user) return res.status(404).json({ message: "Profile not found." });
    const posts = await Post.find({ author: user._id })
      .populate("author", "name username avatar role")
      .populate("comments.user", "name username avatar")
      .sort({ createdAt: -1 });
    return res.json({ user, posts });
  } catch (error) {
    next(error);
  }
};

const toggleFollow = async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts are read-only and cannot follow members." });
    }
    if (!mongoose.isValidObjectId(req.params.id) || req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot follow this account." });
    }
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: "Account not found." });
    if (target.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot be followed." });
    }
    const alreadyFollowing = req.user.following.some((id) => id.equals(target._id));

    if (alreadyFollowing) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: target._id } });
      await User.findByIdAndUpdate(target._id, { $pull: { followers: req.user._id } });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: target._id } });
      await User.findByIdAndUpdate(target._id, { $addToSet: { followers: req.user._id } });
    }
    return res.json({ following: !alreadyFollowing });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  let uploaded;
  try {
    if (req.user.role === "admin") return res.status(403).json({ message: "Admin accounts are read-only." });
    const name = String(req.body.name || "").trim();
    const username = String(req.body.username || "").trim().toLowerCase();
    const bio = String(req.body.bio || "").trim();
    if (!name || name.length > 60 || !/^[a-z0-9_.]{3,24}$/.test(username) || bio.length > 180) {
      return res.status(400).json({ message: "Use a name up to 60 characters, a username with 3–24 letters, numbers, dots or underscores, and a bio up to 180 characters." });
    }
    if (await User.exists({ username, _id: { $ne: req.user._id } })) return res.status(409).json({ message: "That username is already taken." });
    const updates = { name, username, bio };
    const previous = req.file ? await User.findById(req.user._id).select("+avatarPublicId") : null;
    if (req.file) {
      uploaded = await uploadImage(req.file);
      updates.avatar = uploaded.url;
      updates.avatarPublicId = uploaded.publicId;
    }
    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { returnDocument: 'after', runValidators: true });
    uploaded = null;
    if (previous?.avatarPublicId) {
      try { await deleteCloudinaryImage(previous.avatarPublicId); } catch (error) { console.error("Old avatar cleanup:", error.message); }
    }
    return res.json({ user });
  } catch (error) {
    if (uploaded?.publicId) { try { await deleteCloudinaryImage(uploaded.publicId); } catch (cleanupError) { console.error("Avatar cleanup:", cleanupError.message); } }
    if (error.code === 11000) return res.status(409).json({ message: "That username is already taken." });
    next(error);
  }
};

const savedPosts = async (req, res, next) => {
  try {
    const ids = req.user.savedPosts || [];
    const posts = await Post.find({ _id: { $in: ids } }).populate("author", "name username avatar role").populate("comments.user", "name username avatar");
    const positions = new Map(ids.map((id, index) => [String(id), index]));
    posts.sort((a, b) => positions.get(String(b._id)) - positions.get(String(a._id)));
    return res.json({ posts });
  } catch (error) { next(error); }
};

const toggleSave = async (req, res, next) => {
  try {
    if (req.user.role === "admin") return res.status(403).json({ message: "Admin accounts are read-only." });
    if (!mongoose.isValidObjectId(req.params.id) || !await Post.exists({ _id: req.params.id })) return res.status(404).json({ message: "Post not found." });
    const saved = !(req.user.savedPosts || []).some((id) => String(id) === req.params.id);
    await User.findByIdAndUpdate(req.user._id, saved ? { $addToSet: { savedPosts: req.params.id } } : { $pull: { savedPosts: req.params.id } });
    return res.json({ saved });
  } catch (error) { next(error); }
};

const activity = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id }).sort({ updatedAt: -1 }).limit(50).populate("likes", "name username avatar").populate("comments.user", "name username avatar");
    const followers = await User.find({ _id: { $in: req.user.followers } }).select("name username avatar").limit(50);
    const items = followers.map((actor) => ({ id: "follow-" + actor._id, type: "follow", actor }));
    for (const post of posts) {
      for (const actor of post.likes) if (actor && String(actor._id) !== String(req.user._id)) items.push({ id: "like-" + post._id + "-" + actor._id, type: "like", actor, postId: post._id, image: post.image });
      for (const comment of post.comments) if (comment.user && String(comment.user._id) !== String(req.user._id)) items.push({ id: String(comment._id), type: "comment", actor: comment.user, postId: post._id, image: post.image, text: comment.text, createdAt: comment.createdAt });
    }
    items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return res.json({ activity: items.slice(0, 100) });
  } catch (error) { next(error); }
};

module.exports = { listUsers, getProfile, toggleFollow, updateProfile, savedPosts, toggleSave, activity };
