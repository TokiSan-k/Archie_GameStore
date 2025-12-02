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
    // Ensure DB is connected
    if (mongoose.connection.readyState !== 1) {
      await new Promise(resolve => mongoose.connection.once('connected', resolve));
    }
    const db = mongoose.connection.db;
    const collection = db.collection('games_half1');

    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = 12;
    const skip = (page - 1) * limit;

    // Build Query for Filtering
    const query = {
      name: { $exists: true, $ne: "" }
    };

    const { search, minPrice, maxPrice, genre, rating } = req.query;

    // Search filter - partial name matching
    if (search && typeof search === 'string' && search.trim() !== '') {
      query.name = { $regex: search.trim(), $options: 'i' };
    }

    // Price Filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Genre Filter - use $in for array matching
    if (genre && typeof genre === 'string' && genre.trim() !== '') {
      query.genres = { $in: [genre.trim()] };
    }

    // Rating Filter
    if (rating) {
      query.metacritic_score = { $gte: parseInt(rating) };
    }

    // Get total count for pagination
    const total = await collection.countDocuments(query);

    const totalPages = Math.ceil(total / limit);

    // Fetch paginated data
    const games = await collection.find(query)
      .sort({ metacritic_score: -1 }) // Sort by rating descending
      .skip(skip)
      .limit(limit)
      .toArray();
    // Get unique genres for filter (from games_half1)
    let allGenres = [];
    try {
      allGenres = await collection.distinct('genres');
    } catch (e) {
      console.log("Error fetching genres:", e);
    }
    allGenres.sort();

    res.render('GamesHome', {
      games: games,
      genres: allGenres,
      query: req.query,
      pagination: {
        page: page,
        totalPages: totalPages,
        hasPrev: page > 1,
        hasNext: page < totalPages,
        prevPage: page - 1,
        nextPage: page + 1
      }
    });
  } catch (err) {
    console.error("Error in getHome:", err);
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