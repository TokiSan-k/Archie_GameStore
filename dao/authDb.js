const mongoose = require("mongoose");
const User = require("../models/users");

async function ensureDbConnection() {
    if (mongoose.connection.readyState !== 1) {
        await new Promise(resolve => mongoose.connection.once('connected', resolve));
    }
    return mongoose.connection.db;
}

exports.findUserByUsername = async (username) => {
    const db = await ensureDbConnection();
    const user = await db.collection("users").findOne({ username });
    return user;
};

exports.createNewUser = async ({ name, username, email, passwordHash, role }) => {
    // Use Mongoose model instead of raw collection to ensure schema validation
    const newUser = new User({
        name,
        username,
        email,
        passwordHash: passwordHash,
        role: role || 'user',
        wishlist: [],
        cart: []
    });

    await newUser.save();
    return newUser;
};