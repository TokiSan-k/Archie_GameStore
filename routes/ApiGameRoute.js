const express = require("express");
const router = express.Router();
const controller = require("../controllers/ApiGamesController");

router.get("/all", controller.apiGetAllGames);
router.get("/details", controller.apiGetGameDetails);
router.post("/add-game", controller.apiAddGame);
router.put("/update-game", controller.apiUpdateGame);
router.delete("/delete-game", controller.apiDeleteGame);

module.exports = router;