const express = require("express");
const router = express.Router();
const controller = require("../controllers/GamesController");

// show all games
router.get("/archie-game-store-all", controller.getAllGames);

// game details page
router.get("/archie-game", controller.getGameDetails);

// game search page
// router.get("/archie-game-search", controller.searchGames);

// filtered games page
// router.get("/archie-game-genre", controller.filterGamesByGenre);

// top games page
// router.get("/archie-game-top", controller.getTopGames);

// category list page
// router.get("/archie-game-categories", controller.getGameCategories);

// 
module.exports = router;