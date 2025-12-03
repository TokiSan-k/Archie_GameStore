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

exports.getAllGames = async (req, res, next) => {
  try {
    // Ensure DB connection
    if (mongoose.connection.readyState !== 1) {
      await new Promise(resolve => mongoose.connection.once('connected', resolve));
    }

    const db = mongoose.connection.db;
    const collection = db.collection('games_half1');

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = 12;
    const skip = (page - 1) * limit;

    // Filters from request
    const { search, minPrice, maxPrice, genre, rating } = req.query;

    // Base Query (ignore empty names)
    const query = {
      name: { $exists: true, $ne: "" }
    };

    // --------------------------
    // ESCAPE REGEX SPECIAL CHARS
    // --------------------------
    function escapeRegex(text) {
      return text.replace(/[-[\]{}()*+?.,\\^$|#]/g, "\\$&");
    }

    // --------------------------
    // SEARCH FILTER
    // --------------------------
    if (search && search.trim() !== "") {
      const escapedSearch = escapeRegex(search.trim());
      query.name = { $regex: new RegExp(escapedSearch, "i") };
    }

    // --------------------------
    // PRICE FILTER
    // --------------------------
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // --------------------------
    // GENRE FILTER
    // --------------------------
    if (genre && genre.trim() !== "") {
      query.genres = { $in: [genre.trim()] };
    }

    // --------------------------
    // RATING FILTER
    // --------------------------
    if (rating) {
      query.metacritic_score = { $gte: parseInt(rating) };
    }

    // --------------------------
    // PAGINATION COUNT
    // --------------------------
    const total = await collection.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    // --------------------------
    // FETCH GAMES
    // --------------------------
    const games = await collection.find(query)
      .sort({ metacritic_score: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    // --------------------------
    // GET ALL GENRES
    // --------------------------
    let allGenres = [];
    try {
      allGenres = await collection.distinct('genres');
      allGenres = allGenres.filter(g => g && g.trim() !== "").sort();
    } catch (e) {
      console.log("Error fetching genres:", e);
    }

    // --------------------------
    // RENDER VIEW
    // --------------------------
    res.render('GamesHome', {
      games,
      genres: allGenres,
      query: req.query,
      pagination: {
        page,
        totalPages,
        hasPrev: page > 1,
        hasNext: page < totalPages,
        prevPage: page - 1,
        nextPage: page + 1
      }
    });

  } catch (err) {
    console.error("Error in getAllGames:", err);
    next(err);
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