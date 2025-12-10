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

exports.updateUserCurrency = async(req, res)=>{
    try{
        const { amount } = req.body;
        const user_id = req.user?.userId;
        if(!user_id){
            console.log("USERID ERR");
            return res.redirect("/auth/login");
        }

        await User.findByIdAndUpdate(
            user_id,
            {
                $inc: { balance: amount * 100 }
            }
        );

        res.redirect("/user/home");

    }catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
}