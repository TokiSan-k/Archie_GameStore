const jwt = require("jsonwebtoken");
const { clearTokenCookie } = require("../util/util.js")

exports.isAuth = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.redirect("/auth/login");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        console.error("JWT Verification Error:", err.message);
        clearTokenCookie(res);
        return res.redirect("/auth/login");
    }
};

exports.isPublisher = (req, res, next) => {
    if (!req.user || req.user.role !== "publisher") {
        console.log(`Access denied for user: ${req.user ? req.user.username : 'Unknown'} with role: ${req.user ? req.user.role : 'None'}`);
        
        clearTokenCookie(res);
        
        return res.status(403).render("auth/login", {
            err_message: "Access Denied: Publisher role required." 
        });
    }
    next();
};

exports.attachUserDataToView = (req, res, next) => {
    const token = req.cookies.token;
    if (token) {
        const user = jwt.verify(token, process.env.JWT_SECRET);
        res.locals.isLoggedIn = true;
        res.locals.username = user.username;
    }
    next();
};