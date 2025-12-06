const gamesDb = require("../dao/gamesDb");
const Game = require("../models/games");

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
    
    const game = await gamesDb.findGameById({ id });

    if (!game) return res.send("Game not found");

    // convert tags object → array of tag names
    let tags = Object.keys(game.tags || {});

    res.render("GameDetails", { 
        game,
        tags
    });
};

exports.showAddGamePage = async (req, res) => {
    res.render("publisher/addGame", {
        user: req.user // so HBS can use {{user.username}}
    });
};

exports.addNewGame = async (req, res) => {
    try {
        const {
            app_id,
            name,
            release_date,
            required_age,
            price,
            short_description,
            detailed_description,
            header_image,
            screenshots,
            movies,
            genres,
            categories,
            developers
        } = req.body;

        const publisherUsername = req.user.username;   // secure source

        const parsedScreenshots = screenshots ? screenshots.split(",").map(s => s.trim()) : [];
        const parsedMovies = movies ? movies.split(",").map(m => m.trim()) : [];
        const parsedGenres = genres ? genres.split(",").map(g => g.trim()) : [];
        const parsedCategories = categories ? categories.split(",").map(c => c.trim()) : [];
        const parsedDevelopers = developers ? developers.split(",").map(d => d.trim()) : [];

        const newGame = new Game({
            app_id,
            name,
            release_date,
            required_age,
            price,
            short_description,
            detailed_description,
            header_image,

            screenshots: parsedScreenshots,
            movies: parsedMovies,
            genres: parsedGenres,
            categories: parsedCategories,
            developers: parsedDevelopers,

            publishers: [publisherUsername],         // enforced publisher
            publisher_username: publisherUsername    // optional extra field
        });

        await newGame.save();

        res.render("publisher/addGame", {
            success: true,
            user: req.user
        });

    } catch (error) {
        console.error("Error adding game:", error);

        res.render("publisher/addGame", {
            error: "Failed to add game",
            user: req.user
        });
    }
};

exports.showManagePublisherGamesPage = async (req, res) => {
    try {
        const publisherUsername = req.user.username;

        // Fetch only games published by the logged-in publisher
        const games = await Game.find(
            { publishers: publisherUsername },
            {
                app_id: 1,
                name: 1,
                release_date: 1,
                header_image: 1,
                price: 1
            }
        ).lean();

        res.render("publisher/viewGames", { games });

    } catch (error) {
        console.error("Error fetching publisher games:", error);
        res.render("publisher/viewGames", {
            error: "Failed to load games"
        });
    }
};

exports.deletePublisherGame = async (req, res) => {
    try {
        const { app_id } = req.body;
        const publisherUsername = req.user.username;

        // Delete only if the game belongs to the publisher
        const result = await Game.deleteOne({
            app_id: parseInt(app_id),
            publishers: publisherUsername
        });

        if (result.deletedCount === 0) {
            return res.render("publisher/viewGames", {
                error: "Game not found or you do not have permission to delete it."
            });
        }

        res.redirect("/publisher/manage-games");

    } catch (error) {
        console.error("Error deleting game:", error);
        res.render("publisher/viewGames", {
            error: "Failed to delete game"
        });
    }
};


exports.showEditGamePage = async (req, res) => {
    try {
        const { app_id } = req.params;
        const publisherUsername = req.user.username;

        const game = await Game.findOne({
            app_id: parseInt(app_id),
            publishers: publisherUsername
        }).lean();

        if (!game) {
            return res.render("publisher/updateGame", {
                error: "Game not found or you do not have permission to edit it."
            });
        }

        res.render("publisher/updateGame", { game });

    } catch (error) {
        console.error("Error fetching game for edit:", error);
        res.render("publisher/updateGame", {
            error: "Failed to load game for editing"
        });
    }
};

exports.editPublisherGame = async (req, res) => {
    try {
        const { app_id } = req.params;
        const publisherUsername = req.user.username;

        const {
            name,
            release_date,
            required_age,
            price,
            short_description,
            detailed_description,
            header_image,
            screenshots,
            movies,
            genres,
            categories,
            developers
        } = req.body;

        const parsedScreenshots = screenshots ? screenshots.split(",").map(s => s.trim()) : [];
        const parsedMovies = movies ? movies.split(",").map(m => m.trim()) : [];
        const parsedGenres = genres ? genres.split(",").map(g => g.trim()) : [];
        const parsedCategories = categories ? categories.split(",").map(c => c.trim()) : [];
        const parsedDevelopers = developers ? developers.split(",").map(d => d.trim()) : [];

        const result = await Game.updateOne(
            {
                app_id: parseInt(app_id),
                publishers: publisherUsername
            },
            {
                $set: {
                    name,
                    release_date,
                    required_age,
                    price,
                    short_description,
                    detailed_description,
                    header_image,
                    screenshots: parsedScreenshots,
                    movies: parsedMovies,
                    genres: parsedGenres,
                    categories: parsedCategories,
                    developers: parsedDevelopers
                }
            }
        );

        if (!result.matchedCount) {
            return res.render("publisher/updateGame", {
                error: "Game not found or you do not have permission to edit it."
            });
        }

        return res.redirect(`/publisher/manage-games?updated=1`);

    } catch (error) {
        console.error("Error updating game:", error);
        return res.render("publisher/updateGame", {
            error: "Failed to update game."
        });
    }
};