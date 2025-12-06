const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
{
    username: { 
        type: String, 
        required: true, 
        unique: true, 
        trim: true 
    },

    name: { 
        type: String,
        required: true 
    },

    email: { 
        type: String, 
        required: true, 
        unique: true 
    },

    password: { 
        type: String, 
        required: true 
    },

    role: {
        type: String,
        enum: ["user", "publisher"],
        default: "user"
    },

    /* User-only field */
    balance: { 
        type: Number, 
        default: 0 
    },

    /* Publisher-only field */
    publisher_name: { 
        type: String, 
        default: null 
    },

}, 
{ timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);