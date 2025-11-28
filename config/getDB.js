const mongoose = require("mongoose");

async function getDb() {
    if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(process.env.MONGO_URI);
    }
    return mongoose.connection.db;
}

module.exports = getDb;