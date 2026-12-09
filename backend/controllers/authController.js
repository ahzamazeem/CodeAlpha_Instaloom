const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const makeToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (user) => {
  const value = user.toObject ? user.toObject() : user;
  delete value.password;
  return value;
};

const register = async (req, res, next) => {
  try {
    const adminExists = await User.exists({ role: "admin" });
    if (!adminExists) {
      return res.status(503).json({ message: "Admin setup is required before user registration. Run npm run seed:admin first." });
    }

    const { name, username, email, password } = req.body;
    const cleanName = String(name || "").trim();
    const cleanUsername = String(username || "").trim().toLowerCase();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanName || !cleanUsername || !cleanEmail || !password) {
      return res.status(400).json({ message: "Please complete every field." });
    }
    if (cleanName.length > 60 || !/^[a-z0-9_.]{3,24}$/.test(cleanUsername)) {
      return res.status(400).json({ message: "Use a name under 60 characters and a username with 3–24 letters, numbers, dots or underscores." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: "Your password must be at least 8 characters." });
    }

    const existing = await User.findOne({ $or: [{ email: cleanEmail }, { username: cleanUsername }] });
    if (existing) {
      const field = existing.email === cleanEmail ? "email" : "username";
      return res.status(409).json({ message: "That " + field + " is already in use." });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      password: hashed
    });
    return res.status(201).json({ token: makeToken(user._id), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "That email or username is already in use." });
    }
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return res.status(400).json({ message: "Enter your email and password." });

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "That email and password combination did not match." });
    }
    return res.json({ token: makeToken(user._id), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };
