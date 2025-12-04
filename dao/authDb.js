const mongoose = require("mongoose");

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

exports.createNewUser = async ({ username, passwordHash, role }) => {
    const db = await ensureDbConnection();
    const result = await db.collection("users").insertOne({
        username,
        passwordHash,
        role
    });
    return result;
};