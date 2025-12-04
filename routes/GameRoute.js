const express = require("express");
const router = express.Router();
const controller = require("../controllers/GamesController");

// show all games
router.get("/archie-game-store-all", controller.getAllGames);

// game details page
router.get("/archie-game", controller.getGameDetails);


// publisher home page
router.get("/publisher/home", (req, res) => {
    res.render("PublisherHome"); 
});

// 
module.exports = router;