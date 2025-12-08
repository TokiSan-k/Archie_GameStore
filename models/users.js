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

        passwordHash: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["user", "publisher"],
            default: "user"
        },

        /* Wishlist - array of game app_ids */
        wishlist: {
            type: [Number],
            default: []
        },

        /* Cart - array of objects with app_id and quantity */
        cart: [{
            app_id: { type: Number, required: true },
            quantity: { type: Number, default: 1 },
            addedAt: { type: Date, default: Date.now }
        }]
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);