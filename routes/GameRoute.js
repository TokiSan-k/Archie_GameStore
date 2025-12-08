const express = require("express");
const router = express.Router();
const controller = require("../controllers/GamesController");
const { isAuth, isPublisher, attachUserDataToView } = require("../middleware/authMiddleware");

// Middleware to redirect publishers away from game store
const redirectPublisherHome = (req, res, next) => {
    attachUserDataToView(req, res, () => {
        if (res.locals.isLoggedIn && res.locals.role === 'publisher') {
            return res.redirect("/publisher/home");
        }
        next();
    });
};

// show all games - redirect publishers to their home
router.get("/archie-game-store-all", redirectPublisherHome, controller.getAllGames);

// game details page
router.get("/archie-game", controller.getGameDetails);

// publisher home page
router.get("/publisher/home", isAuth, isPublisher, (req, res) => {
    res.render("publisher/PublisherHome");
});

// add new game page
router.get("/publisher/add-game", isAuth, isPublisher, controller.showAddGamePage);

router.post("/publisher/add-game", isAuth, isPublisher, controller.addNewGame);

router.get("/publisher/manage-games", isAuth, isPublisher, controller.showManagePublisherGamesPage);

router.post(
    "/publisher/manage-games/:app_id/delete", isAuth, isPublisher, controller.deletePublisherGame);

router.get("/publisher/manage-games/:app_id/edit", isAuth, isPublisher, controller.showEditGamePage);
router.post("/publisher/manage-games/:app_id/edit", isAuth, isPublisher, controller.editPublisherGame);

router.get("/publisher/stats", isAuth, isPublisher, controller.showPublisherStatsPage);

// 
module.exports = router;