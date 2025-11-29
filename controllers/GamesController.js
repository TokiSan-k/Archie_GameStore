const mongoose = require("mongoose");
const getDb = require("../config/getDB");

// helper: read from both collections
async function readBothCollections(filter = {}, limit = 10, skip = 0) {
    const db = await getDb();

    const col1 = await db.collection("games_half1")
        .find(filter)
        .skip(skip)
        .limit(limit)
        .toArray();

    const col2 = await db.collection("games_half2")
        .find(filter)
        .skip(skip)
        .limit(limit)
        .toArray();

    return [...col1, ...col2];
}

exports.getAllGames = async (req, res) => {
    try {
        const PAGE_SIZE = 20; // how many games per page

        // page number from URL, default = 1
        const page = parseInt(req.query.page) || 1;

        // calculate skip
        const skip = (page - 1) * PAGE_SIZE;

        // fetch games with pagination
        const games = await readBothCollections({}, PAGE_SIZE, skip);

        res.render("GamesTable", {
            games,
            currentPage: page,
            nextPage: page + 1,
            prevPage: page > 1 ? page - 1 : null
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading games");
    }
};

exports.getGameDetails = async (req, res) => {
    const id = parseInt(req.query.id);
    
    const db = await getDb()  ;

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