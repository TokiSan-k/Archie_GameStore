require("dotenv").config();
const mongoose = require("mongoose");

module.exports = {
    port: process.env.PORT,
    mongoURI: process.env.MONGO_URI

};