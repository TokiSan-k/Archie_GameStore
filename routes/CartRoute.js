const express = require("express");
const router = express.Router();
const cartController = require("../controllers/CartController");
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

// Add to cart
router.post("/add", cartController.addToCart);

// Remove from cart
router.post("/remove", cartController.removeFromCart);

// Update quantity
router.post("/update", cartController.updateQuantity);

// View cart page
router.get("/", cartController.getCart);

// Clear cart
router.post("/clear", cartController.clearCart);

router.get("/checkout", cartController.getCheckout);
router.post("/checkout", cartController.processCheckout);

module.exports = router;
