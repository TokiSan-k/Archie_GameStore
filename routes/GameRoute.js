const express = require("express");
const router = express.Router();
const controller = require("../controllers/GamesController");

// show all games
router.get("/archie-game-store-all", controller.getAllGames);

// game details page
router.get("/archie-game", controller.getGameDetails);

// game search page
// router.get("/archie-game-store/game/search", controller.searchGames);
module.exports = router;