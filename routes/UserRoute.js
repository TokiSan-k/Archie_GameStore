const express = require("express");
const router = express.Router();
const wishlistController = require("../controllers/WishlistController");
const userController = require("../controllers/UserController");
const jwt = require("jsonwebtoken");
const {isAuth} = require("../middleware/authMiddleware")

const extractUserFromCookie = (req, res, next) => {
    const token = req.cookies.token;
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded;
        } catch (err) {
            console.error("Invalid or expired token:", err.message);
        }
    }
    
    next();
};

router.use(extractUserFromCookie);

router.get("/home", isAuth, userController.getUserHome);

router.post("/add-currency", isAuth, userController.updateUserCurrency);

module.exports = router;