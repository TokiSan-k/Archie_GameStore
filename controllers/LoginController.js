const mongoose = require("mongoose");
const getDb = require("../config/getDB");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// SHOW LOGIN PAGE
exports.showLoginPage = (req, res) => {
    res.render("auth/Login");   // views/auth/Login.hbs
};

// SHOW REGISTER PAGE
exports.showRegisterPage = (req, res) => {
    res.render("auth/Register"); // views/auth/Register.hbs
};

// HANDLE REGISTER FORM
exports.registerUser = async (req, res) => {
    const { username, password, role } = req.body;

    try {
        const db = await getDb();

        const existing = await db.collection("users").findOne({ username });
        if (existing) {
            return res.render("auth/Register", { 
                error: "Username already exists" 
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await db.collection("users").insertOne({
            username,
            passwordHash,
            role   // save role too
        });

        return res.redirect("/auth/login");

    } catch (err) {
        console.error("REGISTRATION ERROR:", err);
        return res.render("auth/Register", { 
            error: "Something went wrong. Try again." 
        });
    }
};

// HANDLE LOGIN
exports.loginUser = async (req, res) => {
    const { username, password } = req.body;

    try {
        const db = await getDb();
        const user = await db.collection("users").findOne({ username });

        if (!user) {
            return res.render("auth/Login", {
                error: "Invalid username or password"
            });
        }

        const passwordMatch = await bcrypt.compare(password, user.passwordHash);

        if (!passwordMatch) {
            return res.render("auth/Login", {
                error: "Invalid username or password"
            });
        }

        // Create JWT token
        const token = jwt.sign(
            { userId: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // Store token in cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            maxAge: 3600000
        });

        // SUCCESS → Redirect to game store home page
        return res.redirect("/archie-game-store-all");

    } catch (err) {
        console.log(err);
        return res.render("auth/Login", {
            error: "Something went wrong. Try again."
        });
    }
};

// LOGOUT
exports.logoutUser = (req, res) => {
    res.clearCookie("token");
    res.redirect("/auth/login");
};