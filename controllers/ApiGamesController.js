const gamesDb = require("../dao/gamesDb");

exports.apiGetAllGames = async (req, res) => {
    try {
        const PAGE_SIZE = 20;
        const page = parseInt(req.query.page) || 1;

        // Correct skip logic
        const limit = PAGE_SIZE;
        const skip = (page - 1) * limit;

        // Match correct DAO signature: getAllGamesPaginated(limit, skip)
        const games = await gamesDb.getAllGamesPaginated(limit, skip);

        res.status(200).json({
            games,
            currentPage: page,
            hasNextPage: games.length === limit,
            nextPage: games.length === limit ? page + 1 : null,
            prevPage: page > 1 ? page - 1 : null
        });

    } catch (err) {
        console.error("Pagination API Error:", err);
        res.status(500).json({ error: "Error loading games" });
    }
};

exports.apiGetGameDetails = async (req, res) => {
    try {
        const id = parseInt(req.query.id);

        if (isNaN(id)) {
            return res.status(400).json({ error: "Invalid game id" });
        }

        const game = await gamesDb.findGameById(id);

        if (!game) {
            return res.status(404).json({ error: "Game not found" });
        }

        const tags = Object.keys(game.tags || {});

        res.status(200).json({ ...game, tags });

    } catch (err) {
        console.error("Get Game Details Error:", err);
        res.status(500).json({ error: "Error loading game details" });
    }
};

exports.apiAddGame = async (req, res) => {
    try {
        const newGame = req.body;

        if (!newGame.app_id || !newGame.name) {
            return res.status(400).json({ error: "app_id and name are required" });
        }

        const existingGame = await gamesDb.findGameById(newGame.app_id);
        if (existingGame) {
            return res.status(409).json({ error: "Game with this app_id already exists" });
        }

        await gamesDb.addGame(newGame);

        res.status(201).json({
            message: "Game added successfully",
            game: newGame
        });

    } catch (err) {
        console.error("Add Game Error:", err);
        res.status(500).json({ error: "Error adding game" });
    }
};

exports.apiUpdateGame = async (req, res) => {
    try {
        const updatedGame = req.body;

        if (!updatedGame.app_id) {
            return res.status(400).json({ error: "app_id is required for update" });
        }

        const result = await gamesDb.updateGame(updatedGame.app_id, updatedGame);

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: "Game not found" });
        }

        res.json({ message: "Game updated successfully" });

    } catch (err) {
        console.error("Update Game Error:", err);
        res.status(500).json({ error: "Error updating game" });
    }
};

exports.apiDeleteGame = async (req, res) => {
    try {
        const app_id = parseInt(req.body.app_id);

        if (!app_id) {
            return res.status(400).json({ error: "app_id is required for deletion" });
        }

        const result = await gamesDb.deleteGame(app_id);

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: "Game not found" });
        }

        res.json({ message: "Game deleted successfully" });

    } catch (err) {
        console.error("Delete Game Error:", err);
        res.status(500).json({ error: "Error deleting game" });
    }
};