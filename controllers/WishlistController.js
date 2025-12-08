const User = require("../models/users");
const Game = require("../models/games");

// Add game to wishlist
exports.addToWishlist = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in to add to wishlist" });
        }

        const { gameId } = req.body;
        const gameIdNum = parseInt(gameId);

        // Check if game exists
        const game = await Game.findOne({ app_id: gameIdNum });
        if (!game) {
            return res.status(404).json({ success: false, message: "Game not found" });
        }

        // Find user and add to wishlist if not already there
        const user = await User.findOne({ username: req.user.username });

        if (user.wishlist.includes(gameIdNum)) {
            return res.json({ success: true, message: "Game already in wishlist", inWishlist: true });
        }

        user.wishlist.push(gameIdNum);
        await user.save();

        res.json({ success: true, message: "Game added to wishlist", inWishlist: true });
    } catch (error) {
        console.error("Error adding to wishlist:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Remove game from wishlist
exports.removeFromWishlist = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in" });
        }

        const { gameId } = req.body;
        const gameIdNum = parseInt(gameId);

        const user = await User.findOne({ username: req.user.username });
        user.wishlist = user.wishlist.filter(id => id !== gameIdNum);
        await user.save();

        res.json({ success: true, message: "Game removed from wishlist", inWishlist: false });
    } catch (error) {
        console.error("Error removing from wishlist:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Get wishlist page with games
exports.getWishlist = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.redirect("/auth/login");
        }

        const page = parseInt(req.query.page) || 1;
        const limit = 12;
        const skip = (page - 1) * limit;

        const user = await User.findOne({ username: req.user.username });

        if (!user.wishlist || user.wishlist.length === 0) {
            return res.render("Wishlist", {
                games: [],
                pagination: { page: 1, totalPages: 0, hasPrev: false, hasNext: false }
            });
        }

        // Get total count
        const total = user.wishlist.length;
        const totalPages = Math.ceil(total / limit);

        // Get paginated game IDs
        const paginatedIds = user.wishlist.slice(skip, skip + limit);

        // Fetch games
        const games = await Game.find({ app_id: { $in: paginatedIds } }).lean();

        res.render("Wishlist", {
            games,
            pagination: {
                page,
                totalPages,
                hasPrev: page > 1,
                hasNext: page < totalPages,
                prevPage: page - 1,
                nextPage: page + 1
            }
        });
    } catch (error) {
        console.error("Error fetching wishlist:", error);
        res.render("Wishlist", {
            games: [],
            error: "Error loading wishlist",
            pagination: { page: 1, totalPages: 0, hasPrev: false, hasNext: false }
        });
    }
};

// Get wishlist items (API endpoint for state initialization)
exports.getWishlistItems = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ wishlist: [] });
        }

        const user = await User.findOne({ username: req.user.username });
        res.json({ wishlist: user.wishlist || [] });
    } catch (error) {
        console.error("Error fetching wishlist items:", error);
        res.status(500).json({ wishlist: [] });
    }
};

// Check if game is in wishlist
exports.checkWishlistStatus = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.json({ inWishlist: false });
        }

        const { gameId } = req.params;
        const gameIdNum = parseInt(gameId);

        const user = await User.findOne({ username: req.user.username });
        const inWishlist = user.wishlist.includes(gameIdNum);

        res.json({ inWishlist });
    } catch (error) {
        console.error("Error checking wishlist status:", error);
        res.json({ inWishlist: false });
    }
};
