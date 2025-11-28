// config/getDB.js
const mongoose = require("mongoose");

async function getDb() {
    // 1. Ensure mongoose is connected
    if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 8000,
        });
    }

    // 2. Wait until native driver is initialized
    if (!mongoose.connection.db) {
        await new Promise((resolve) => {
            mongoose.connection.once("connected", resolve);
        });
    }

    // 3. Now DB is guaranteed to exist
    return mongoose.connection.db;
}

module.exports = getDb;