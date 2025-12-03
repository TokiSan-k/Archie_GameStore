const express = require("express");
const router = express.Router();
const auth = require("../controllers/LoginController");

router.get("/login", auth.showLoginPage);
router.post("/login", auth.loginUser);

router.get("/register", auth.showRegisterPage);
router.post("/register", auth.registerUser);

router.get("/logout", auth.logoutUser);

module.exports = router;