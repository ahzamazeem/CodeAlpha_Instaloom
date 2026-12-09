const Post = require("../models/Post");
const User = require("../models/User");

const getStats = async (req, res, next) => {
  try {
    const [users, posts, totals] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Post.aggregate([
        {
          $project: {
            commentCount: { $size: { $ifNull: ["$comments", []] } },
            likeCount: { $size: { $ifNull: ["$likes", []] } }
          }
        },
        { $group: { _id: null, comments: { $sum: "$commentCount" }, likes: { $sum: "$likeCount" } } }
      ])
    ]);
    return res.json({ users, posts, comments: totals[0]?.comments || 0, likes: totals[0]?.likes || 0 });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select("name username email role followers following createdAt")
      .sort({ createdAt: -1 });
    users.sort((left, right) => right.followers.length - left.followers.length);
    return res.json({ users });
  } catch (error) {
    next(error);
  }
};

const listPosts = async (req, res, next) => {
  try {
    const posts = await Post.find()
      .populate("author", "name username avatar role")
      .populate("comments.user", "name username")
      .sort({ createdAt: -1 });
    posts.sort((left, right) => {
      const engagement = (post) => post.likes.length + post.comments.length;
      return engagement(right) - engagement(left) || right.createdAt - left.createdAt;
    });
    return res.json({ posts });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, listUsers, listPosts };
