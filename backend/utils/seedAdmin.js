const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const path = require("path");
const User = require("../models/User");

const createInternalUsername = async (name) => {
  const base = String(name)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_.]+/g, ".")
    .replace(/^[._]+|[._]+$/g, "")
    .slice(0, 24)
    .replace(/[._]+$/g, "") || "admin";

  const safeBase = base.length >= 3 ? base : "admin";
  let username = safeBase;
  let suffix = 1;
  while (await User.exists({ username })) {
    const tail = String(suffix++);
    username = safeBase.slice(0, 24 - tail.length) + tail;
  }
  return username;
};

const seedAdmin = async () => {
  const { ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD } = process.env;
  const name = String(ADMIN_NAME || "").trim();
  if (!ADMIN_EMAIL || !name || !ADMIN_PASSWORD) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first.");
  }

  const email = ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email });
  if (existing) {
    await User.updateMany({ following: existing._id }, { $pull: { following: existing._id } });
    existing.name = name;
    existing.role = "admin";
    existing.followers = [];
    existing.following = [];
    await existing.save();
    return existing;
  }

  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const username = await createInternalUsername(name);
  const admin = await User.create({
    name,
    username,
    email,
    password,
    role: "admin",
    bio: "Keeping the community kind and thriving."
  });
  console.log("Admin account seeded for " + email);
  return admin;
};

module.exports = seedAdmin;

if (require.main === module) {
  require("dotenv").config({ path: path.join(__dirname, "../.env") });
  if (!process.env.MONGO_URI) {
    console.error("Set MONGO_URI in backend/.env before seeding.");
    process.exitCode = 1;
  } else {
    mongoose.connect(process.env.MONGO_URI)
      .then(seedAdmin)
      .then(() => mongoose.disconnect())
      .catch(async (error) => {
        console.error("Admin seed failed:", error.message);
        await mongoose.disconnect();
        process.exitCode = 1;
      });
  }
}
