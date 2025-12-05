exports.clearTokenCookie = (res) => {
    res.locals.isLoggedIn = false;
    res.locals.username = ""
    res.clearCookie("token")
};