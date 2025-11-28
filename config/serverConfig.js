require('dotenv').config();

module.exports = {
    port: process.env.PORT,
    mongoURI: process.env.MONGO_URI,
    env: process.env.NODE_ENV || "development"
};