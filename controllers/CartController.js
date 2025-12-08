const User = require("../models/users");
const Game = require("../models/games");

// Add game to cart
exports.addToCart = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in to add to cart" });
        }

        const { gameId, quantity } = req.body;
        const gameIdNum = parseInt(gameId);
        const qty = parseInt(quantity) || 1;

        // Check if game exists
        const game = await Game.findOne({ app_id: gameIdNum });
        if (!game) {
            return res.status(404).json({ success: false, message: "Game not found" });
        }

        const user = await User.findOne({ username: req.user.username });

        // Check if game already in cart
        const existingItem = user.cart.find(item => item.app_id === gameIdNum);

        if (existingItem) {
            existingItem.quantity += qty;
        } else {
            user.cart.push({ app_id: gameIdNum, quantity: qty });
        }

        await user.save();

        res.json({ success: true, message: "Game added to cart", cartCount: user.cart.length });
    } catch (error) {
        console.error("Error adding to cart:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Remove game from cart
exports.removeFromCart = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in" });
        }

        const { gameId } = req.body;
        const gameIdNum = parseInt(gameId);

        const user = await User.findOne({ username: req.user.username });
        user.cart = user.cart.filter(item => item.app_id !== gameIdNum);
        await user.save();

        res.json({ success: true, message: "Game removed from cart", cartCount: user.cart.length });
    } catch (error) {
        console.error("Error removing from cart:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Update quantity in cart
exports.updateQuantity = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in" });
        }

        const { gameId, quantity } = req.body;
        const gameIdNum = parseInt(gameId);
        const qty = parseInt(quantity);

        if (qty < 1) {
            return exports.removeFromCart(req, res);
        }

        const user = await User.findOne({ username: req.user.username });
        const cartItem = user.cart.find(item => item.app_id === gameIdNum);

        if (cartItem) {
            cartItem.quantity = qty;
            await user.save();
        }

        res.json({ success: true, message: "Quantity updated" });
    } catch (error) {
        console.error("Error updating quantity:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Get cart page with games
exports.getCart = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.redirect("/auth/login");
        }

        const user = await User.findOne({ username: req.user.username });

        if (!user.cart || user.cart.length === 0) {
            return res.render("Cart", {
                cartItems: [],
                totalPrice: 0
            });
        }

        // Get all game IDs from cart
        const gameIds = user.cart.map(item => item.app_id);
        const games = await Game.find({ app_id: { $in: gameIds } }).lean();

        // Combine cart info with game details
        const cartItems = user.cart.map(cartItem => {
            const game = games.find(g => g.app_id === cartItem.app_id);
            return {
                ...game,
                quantity: cartItem.quantity,
                subtotal: (game?.price || 0) * cartItem.quantity
            };
        }).filter(item => item.app_id); // Filter out any missing games

        // Calculate total price
        const totalPrice = cartItems.reduce((sum, item) => sum + item.subtotal, 0);

        res.render("Cart", {
            cartItems,
            totalPrice: totalPrice.toFixed(2)
        });
    } catch (error) {
        console.error("Error fetching cart:", error);
        res.render("Cart", {
            cartItems: [],
            totalPrice: 0,
            error: "Error loading cart"
        });
    }
};

// Clear cart
exports.clearCart = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in" });
        }

        const user = await User.findOne({ username: req.user.username });
        user.cart = [];
        await user.save();

        res.json({ success: true, message: "Cart cleared" });
    } catch (error) {
        console.error("Error clearing cart:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
