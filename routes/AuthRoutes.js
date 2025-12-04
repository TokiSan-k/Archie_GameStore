const express = require("express");
const router = express.Router();
const auth = require("../controllers/AuthController");
const { verifyToken } = require("../middleware/authMiddleware");

router.get("/login", auth.showLoginPage);
router.post("/login", auth.loginUser);

router.get("/register", auth.showRegisterPage);
router.post("/register", auth.registerUser);

router.get("/logout", auth.logoutUser);

// PUBLISHER HOME
router.get("/publisher/home", verifyToken, (req, res) => {
    res.render("publisher/PublisherHome", {
        username: req.user?.username,
        role: req.user?.role
    });
});

module.exports = router;