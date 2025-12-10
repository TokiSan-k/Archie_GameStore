const express = require("express");
const router = express.Router();
const auth = require("../controllers/AuthController");
const { isAuth, isPublisher } = require("../middleware/authMiddleware");

router.get("/login", auth.showLoginPage);
router.post("/login", auth.loginUser);

router.get("/register", auth.showRegisterPage);
router.post("/register", auth.registerUser);

router.get("/logout", auth.logoutUser);

// PUBLISHER HOME
router.get("/publisher/home", isAuth, isPublisher, (req, res) => {
    res.render("publisher/PublisherHome", {
        username: req.user?.username,
        role: req.user?.role
    });
});

router.get("/register-publisher", auth.showPublisherRegisterPage);
router.post("/register-publisher", auth.registerPublisher);

router.get("/publisher/profile", isAuth, isPublisher, auth.showPublisherProfile);
router.post("/publisher/profile", isAuth, isPublisher, auth.updatePublisherProfile);
module.exports = router;