const express = require("express");
const router = express.Router();
const wishlistController = require("../controllers/WishlistController");
const jwt = require("jsonwebtoken");

// Middleware to extract user from cookie for API calls
const extractUserFromCookie = (req, res, next) => {
    const token = req.cookies.token;
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded;
        } catch (err) {
            console.error("JWT verification error:", err.message);
        }
    }
    next();
};

// Apply middleware to all routes
router.use(extractUserFromCookie);

// Add to wishlist
router.post("/add", wishlistController.addToWishlist);

// Remove from wishlist
router.post("/remove", wishlistController.removeFromWishlist);

// View wishlist page
router.get("/", wishlistController.getWishlist);

// API endpoint to get wishlist items (for state initialization)
router.get("/api/items", wishlistController.getWishlistItems);

// Check wishlist status for a game
router.get("/check/:gameId", wishlistController.checkWishlistStatus);

module.exports = router;
