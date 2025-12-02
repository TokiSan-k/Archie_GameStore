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

exports.apiGetAllGames = async (req, res) => {
    try {
        const PAGE_SIZE = 20; // how many games per page

        // page number from URL, default = 1
        const page = parseInt(req.query.page) || 1;

        // calculate skip
        const skip = (page - 1) * PAGE_SIZE;

        // fetch games with pagination
        const games = await readBothCollections({}, PAGE_SIZE, skip);

        res.status(200).json({
            games,
            currentPage: page,
            nextPage: page + 1,
            prevPage: page > 1 ? page - 1 : null
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error loading games" });
    }
};

exports.apiGetGameDetails = async (req, res) => {
    const id = parseInt(req.query.id);
    
    const db = await getDb()  ;

    let game = await db.collection("games_half1").findOne({ app_id: id });
    if (!game) game = await db.collection("games_half2").findOne({ app_id: id });

    if (!game) return res.status(404).json({ error: "Game not found" });

    // convert tags object → array of tag names
    let tags = Object.keys(game.tags || {});

    res.status(200).json({ ...game, tags });
};

exports.apiAddGame = async (req, res) => {
    try {
        const db = await getDb();
        const newGame = req.body;

        // Simple validation
        if (!newGame.app_id || !newGame.name) {
            return res.status(400).json({ error: "app_id and name are required" });
        }

        // if game. exists already in either collection, reject
        let existingGame = await db.collection("games_half1").findOne({ app_id: newGame.app_id });
        if (!existingGame) {
            existingGame = await db.collection("games_half2").findOne({ app_id: newGame.app_id });
        }
        if (existingGame) {
            return res.status(409).json({ error: "Game with this app_id already exists" });
        }

        // Decide which collection to insert into based on app_id
        const collectionName = newGame.app_id % 2 === 0 ? "games_half1" : "games_half2";

        await db.collection(collectionName).insertOne(newGame);

        res.status(201).json({ message: "Game added successfully", game: newGame });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error adding game" });
    }
};

exports.apiUpdateGame = async (req, res) => {
    try {
        const db = await getDb();
        const updatedGame = req.body;

        if (!updatedGame.app_id) {
            return res.status(400).json({ error: "app_id is required for update" });
        }

        // Try to update in both collections
        let result = await db.collection("games_half1").updateOne(
            { app_id: updatedGame.app_id },
            { $set: updatedGame }
        );

        if (result.matchedCount === 0) {
            result = await db.collection("games_half2").updateOne(
                { app_id: updatedGame.app_id },
                { $set: updatedGame }
            );
        }

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: "Game not found" });
        }

        res.status(200).json({ message: "Game updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error updating game" });
    }
};

exports.apiDeleteGame = async (req, res) => {
    try {
        const db = await getDb();
        const app_id = parseInt(req.body.app_id);

        if (!app_id) {
            return res.status(400).json({ error: "app_id is required for deletion" });
        }

        // Try to delete from both collections
        let result = await db.collection("games_half1").deleteOne({ app_id: app_id });

        if (result.deletedCount === 0) {
            result = await db.collection("games_half2").deleteOne({ app_id: app_id });
        }

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: "Game not found" });
        }

        res.status(200).json({ message: "Game deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error deleting game" });
    }
};