const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const authDb = require("../dao/authDb");
const User = require("../models/users");   // ADDED (required)
const { clearTokenCookie } = require("../util/util.js");

const jwt_token_Expire = "2h";
const res_cookie_Age = 2 * 3600000;

exports.showLoginPage = (req, res) => {
    const token = req.cookies.token;
    if (token) {
        clearTokenCookie(res);
    }
    res.render("auth/Login");
};

exports.showRegisterPage = (req, res) => {
    if (req.cookies.token)
        clearTokenCookie(res);
    res.render("auth/Register");
};

exports.registerUser = async (req, res) => {
    const { username, password, role } = req.body;

    try {
        const existing = await authDb.findUserByUsername(username);
        if (existing) {
            return res.render("auth/Register", {
                error: "Username already exists"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        // FIX: get returned created user
        const newUser = await authDb.createNewUser({
            username,
            passwordHash,
            role
        });

        // FIX: 'user' → 'newUser'
        const token = jwt.sign(
            { userId: newUser._id, username: newUser.username, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: jwt_token_Expire }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: res_cookie_Age
        });

        return res.redirect("/archie-game-store-all");

    } catch (err) {
        console.error("REGISTRATION ERROR:", err);
        return res.render("auth/Register", {
            error: "Something went wrong. Try again."
        });
    }
};

exports.loginUser = async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await authDb.findUserByUsername(username);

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

        const token = jwt.sign(
            { userId: user._id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: jwt_token_Expire }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: res_cookie_Age
        });

        // FOR NOW JUST FOR SHOWCASE IN MEET
        if (user.role === 'publisher') {
            return res.redirect("/publisher/home");
        }

        return res.redirect("/archie-game-store-all");

    } catch (err) {
        console.log(err);
        return res.render("auth/Login", {
            error: "Something went wrong. Try again."
        });
    }
};

exports.showPublisherRegisterPage = (req, res) => {
    res.render("auth/RegisterPublisher");
};

exports.registerPublisher = async (req, res) => {
    try {
        const { publisher_name, username, email, password } = req.body;

        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.render("auth/RegisterPublisher", {
                error: "Email or username already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newPublisher = new User({
            publisher_name,
            username,
            email,
            passwordHash: hashedPassword,   // FIX: correct field name
            role: "publisher"
        });

        await newPublisher.save();

        return res.redirect("/auth/login?registered=publisher");

    } catch (err) {
        console.error("Publisher Registration Error:", err);
        return res.render("auth/RegisterPublisher", {
            error: "Failed to create publisher account."
        });
    }
};

exports.logoutUser = (req, res) => {
    clearTokenCookie(res);
    res.redirect("/archie-game-store-all");
};