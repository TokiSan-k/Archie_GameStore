const mongoose = require("mongoose");

async function ensureDbConnection() {
    if (mongoose.connection.readyState !== 1) {
        await new Promise(resolve => mongoose.connection.once('connected', resolve));
    }
    return mongoose.connection.db;
}

function escapeRegex(text) {
    return text.replace(/[-[\]{}()*+?.,\\^$|#]/g, "\\$&");
}

function buildQuery(filters = {}) {
    const { search, minPrice, maxPrice, genre, windows, mac, linux, categories } = filters;

    const query = {
        name: { $exists: true, $ne: "" }
    };

    if (search && search.trim() !== "") {
        const escapedSearch = escapeRegex(search.trim());
        query.name = { $regex: new RegExp(escapedSearch, "i") };
    }

    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = parseFloat(minPrice);
        if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    if (genre && genre.trim() !== "") {
        query.genres = { $in: [genre.trim()] };
    }

    // OS Filters - OR logic (match any selected OS)
    const osFilters = [];
    if (windows === 'true') osFilters.push({ windows: true });
    if (mac === 'true') osFilters.push({ mac: true });
    if (linux === 'true') osFilters.push({ linux: true });

    if (osFilters.length > 0) {
        query.$or = osFilters;
    }

    // Category Filters - OR logic (match any selected category)
    if (categories) {
        const categoryArray = Array.isArray(categories) ? categories : [categories];
        if (categoryArray.length > 0) {
            query.categories = { $in: categoryArray };
        }
    }

    return query;
}

exports.getFilteredGames = async ({ page = 1, limit = 12, ...filters } = {}) => {
    const db = await ensureDbConnection();
    const collection = db.collection('games');

    const skip = (page - 1) * limit;
    const query = buildQuery(filters);

    const total = await collection.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const games = await collection.find(query)
        .sort({ metacritic_score: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();

    return { games, total, totalPages };
};

exports.getAllGenres = async () => {
    try {
        const db = await ensureDbConnection();
        const collection = db.collection('games');

        let allGenres = await collection.distinct('genres');
        allGenres = allGenres.filter(g => g && g.trim() !== "").sort();
        return allGenres;
    } catch (e) {
        console.error("Error fetching genres:", e);
        return [];
    }
};

exports.findGameById = async ({ id }) => {
    const db = await ensureDbConnection();
    const collection = db.collection('games');
    const query = { app_id: id };

    const game = await collection.findOne(query);

    return game;
};



exports.addGame = async (gameData) => {
    const db = await ensureDbConnection();
    const collection = db.collection("games");
    const result = await collection.insertOne(gameData);
    return result;
};

exports.updateGame = async (app_id, updateData) => {
    const db = await ensureDbConnection();
    const collection = db.collection("games");

    const result = await collection.updateOne(
        { app_id: app_id },
        { $set: updateData }
    );
    return result;
};

exports.deleteGame = async (app_id) => {
    const db = await ensureDbConnection();
    const collection = db.collection("games");
    const result = await collection.deleteOne({ app_id: app_id });
    return result;
};

exports.getAllGamesPaginated = async (limit, skip) => {
    const db = await ensureDbConnection();

    return await db.collection("games")
        .find({})
        .skip(skip)
        .limit(limit)
        .toArray();
};

exports.apiGetGameDetails = async (req, res) => {
    const id = req.query.id;
    console.log("ID received:", id);

    const game = await gamesDb.findGameById(id);
    console.log("Game fetched:", game);

    if (!game) {
        return res.status(404).json({ error: "Game not found" });
    }

    return res.render("game-details", { game });
};