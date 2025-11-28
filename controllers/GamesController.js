const mongoose = require("mongoose");
const getDb = require("../config/getDB");

// helper: read from both collections
async function readBothCollections(filter = {}, limit = 1000) {
    const db = mongoose.connection.db;

    const col1 = await db.collection("games_half1")
        .find(filter)
        .limit(limit)
        .toArray();

    const col2 = await db.collection("games_half2")
        .find(filter)
        .limit(limit)
        .toArray();

    return [...col1, ...col2];
}

exports.getAllGames = async (req, res) => {
    try {
        const games = await readBothCollections({}, 10); // limit 200 for performance

        res.render("GamesTable", { games });
    } catch (err) {
        console.log(err);
        res.status(500).send("Error loading games");
    }
};

exports.getGameDetails = async (req, res) => {
    const id = parseInt(req.query.id);
    const db = mongoose.connection.db;

    let game = await db.collection("games_half1").findOne({ app_id: id });
    if (!game) game = await db.collection("games_half2").findOne({ app_id: id });

    if (!game) return res.send("Game not found");

    // convert tags object → array of tag names
    let tags = Object.keys(game.tags || {});

    res.render("GameDetails", { 
        game,
        tags
    });
};