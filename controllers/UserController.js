const User = require("../models/users");
const Game = require("../models/games");

exports.getUserHome = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).lean();
        
        const wishlistGames = await Game.find(
            { app_id: { $in: user.wishlist || [] } }
        ).lean();

        const libraryGames = await Game.find({
            app_id: { $in: user.library || [] }
        }).lean();

        res.render("user/UserHome", {
            user,
            wishlistGames,
            libraryGames,
            pageTitle: `${user.username}'s Home`,
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
};