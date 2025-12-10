const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const authDb = require("../dao/authDb");
const User = require("../models/users");
const { clearTokenCookie } = require("../util/util.js");

const jwt_token_Expire = "2h";
const res_cookie_Age = 2 * 3600000;

exports.showLoginPage = (req, res) => {
    const token = req.cookies.token;
    if (token) clearTokenCookie(res);

    res.render("auth/Login", {
        hideHeaderItems: true
    });
};

exports.showRegisterPage = (req, res) => {
    if (req.cookies.token) clearTokenCookie(res);

    res.render("auth/Register", {
        hideHeaderItems: true
    });
};

exports.registerUser = async (req, res) => {
    const { name, username, email, password, role } = req.body;

    try {
        const existing = await authDb.findUserByUsername(username);
        if (existing) {
            return res.render("auth/Register", {
                error: "Username already exists",
                hideHeaderItems: true
            });
        }

        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.render("auth/Register", {
                error: "Email already exists",
                hideHeaderItems: true
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const newUser = await authDb.createNewUser({
            name,
            username,
            email,
            passwordHash,
            role: role || 'user'
        });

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
            error: "Something went wrong. Try again.",
            hideHeaderItems: true
        });
    }
};

exports.loginUser = async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await authDb.findUserByUsername(username);

        if (!user) {
            return res.render("auth/Login", {
                error: "Invalid username or password",
                hideHeaderItems: true
            });
        }

        const passwordMatch = await bcrypt.compare(password, user.passwordHash);

        if (!passwordMatch) {
            return res.render("auth/Login", {
                error: "Invalid username or password",
                hideHeaderItems: true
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

        if (user.role === 'publisher') {
            return res.redirect("/publisher/stats");
        }

        return res.redirect("/archie-game-store-all");

    } catch (err) {
        console.log(err);
        return res.render("auth/Login", {
            error: "Something went wrong. Try again.",
            hideHeaderItems: true
        });
    }
};

exports.showPublisherRegisterPage = (req, res) => {
    res.render("auth/RegisterPublisher", {
        hideHeaderItems: true
    });
};

exports.registerPublisher = async (req, res) => {
    try {
        const { publisher_name, username, email, password } = req.body;

        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.render("auth/RegisterPublisher", {
                error: "Email or username already exists.",
                hideHeaderItems: true
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newPublisher = new User({
            name: publisher_name,
            username,
            email,
            passwordHash: hashedPassword,
            role: "publisher"
        });

        await newPublisher.save();

        return res.redirect("/auth/login?registered=publisher");

    } catch (err) {
        console.error("Publisher Registration Error:", err);
        return res.render("auth/RegisterPublisher", {
            error: "Failed to create publisher account.",
            hideHeaderItems: true
        });
    }
};

exports.showPublisherProfile = async (req, res) => {
    try {
        // req.user.userId comes from the JWT
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.render("publisher/Profile", {
                error: "User not found."
            });
        }

        res.render("publisher/Profile", {
            username: user.username,
            email: user.email,
            name: user.name,
            role: user.role
        });

    } catch (err) {
        console.error("SHOW PROFILE ERROR:", err);
        res.render("publisher/Profile", {
            error: "Could not load profile."
        });
    }
};

exports.updatePublisherProfile = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.render("publisher/Profile", {
                error: "User not found."
            });
        }

        user.name = name;
        user.email = email;

        if (password && password.trim() !== "") {
            user.passwordHash = await bcrypt.hash(password, 10);
        }

        await user.save();

        res.render("publisher/Profile", {
            success: "Profile updated successfully.",
            username: user.username,
            email: user.email,
            name: user.name,
            role: user.role
        });

    } catch (err) {
        console.error("UPDATE PROFILE ERROR:", err);
        res.render("publisher/Profile", {
            error: "Failed to update profile."
        });
    }
};

exports.logoutUser = (req, res) => {
    clearTokenCookie(res);
    res.redirect("/archie-game-store-all");
};