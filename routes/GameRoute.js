const express = require("express");
const router = express.Router();
const controller = require("../controllers/GamesController");
const { isAuth, isPublisher } = require("../middleware/authMiddleware");

// show all games
router.get("/archie-game-store-all", controller.getAllGames);

// game details page
router.get("/archie-game", controller.getGameDetails);

// publisher home page
router.get("/publisher/home", isAuth, isPublisher, (req, res) => {
    res.render("PublisherHome"); 
});

// 
module.exports = router;