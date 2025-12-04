const gamesDb = require("../dao/gamesDb");

exports.getAllGames = async (req, res, next) => {
    try {
        // Pagination setup
        const page = parseInt(req.query.page) || 1;
        const limit = 12;

        // Filters from request
        const { search, minPrice, maxPrice, genre, rating } = req.query;

        // FETCH GAMES & COUNT (Controller is unaware of the single collection change)
        const { games, totalPages } = await gamesDb.getFilteredGames({
            page,
            limit,
            search,
            minPrice,
            maxPrice,
            genre,
            rating
        });

        // GET ALL GENRES 
        const allGenres = await gamesDb.getAllGenres();

        // RENDER VIEW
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

    // FIND GAME (Controller is unaware of the single collection change)
    const game = await gamesDb.findGameById({ id });

    if (!game) return res.send("Game not found");

    // convert tags object → array of tag names
    let tags = Object.keys(game.tags || {});

    res.render("GameDetails", { 
        game,
        tags
    });
};