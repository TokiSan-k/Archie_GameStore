const gamesDb = require("../dao/gamesDb");
const Game = require("../models/games");

exports.getAllGames = async (req, res, next) => {
    try {
        // Pagination setup
        const page = parseInt(req.query.page) || 1;
        const limit = 12;

        // Filters from request
        const { search, minPrice, maxPrice, genre, windows, mac, linux, categories } = req.query;

        // FETCH GAMES & COUNT
        const { games, totalPages } = await gamesDb.getFilteredGames({
            page,
            limit,
            search,
            minPrice,
            maxPrice,
            genre,
            windows,
            mac,
            linux,
            categories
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
            about_the_game, // <--- ADDED HERE
            header_image,
            screenshots,
            movies,
            genres,
            categories,
            developers
        } = req.body;

        const publisherUsername = req.user.username;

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
            about_the_game, // <--- ADDED HERE
            header_image,

            screenshots: parsedScreenshots,
            movies: parsedMovies,
            genres: parsedGenres,
            categories: parsedCategories,
            developers: parsedDevelopers,

            publishers: [publisherUsername],
            publisher_username: publisherUsername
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

        console.log(`[UPDATE] User: ${publisherUsername} | AppID: ${app_id}`);

        const {
            name,
            release_date,
            required_age,
            price,
            short_description,
            detailed_description,
            about_the_game, // <--- ADDED HERE
            header_image,
            screenshots,
            movies,
            genres,
            categories,
            developers
        } = req.body;

        // Parse lists (handle empty strings safely)
        const parsedScreenshots = screenshots ? screenshots.split(",").map(s => s.trim()).filter(s => s) : [];
        const parsedMovies = movies ? movies.split(",").map(m => m.trim()).filter(m => m) : [];
        const parsedGenres = genres ? genres.split(",").map(g => g.trim()).filter(g => g) : [];
        const parsedCategories = categories ? categories.split(",").map(c => c.trim()).filter(c => c) : [];
        const parsedDevelopers = developers ? developers.split(",").map(d => d.trim()).filter(d => d) : [];

        // Try to find the game first to ensure it exists and matches the publisher
        const query = {
            $or: [{ app_id: parseInt(app_id) }, { app_id: app_id.toString() }],
            publishers: publisherUsername
        };

        const result = await Game.updateOne(
            query,
            {
                $set: {
                    name,
                    release_date,
                    required_age,
                    price,
                    short_description,
                    detailed_description,
                    about_the_game,
                    header_image,
                    screenshots: parsedScreenshots,
                    movies: parsedMovies,
                    genres: parsedGenres,
                    categories: parsedCategories,
                    developers: parsedDevelopers
                }
            }
        );

        console.log("[UPDATE RESULT]", result);

        if (result.matchedCount === 0) {
            console.warn("[UPDATE FAIL] Game not found or permission denied.");
            return res.render("publisher/updateGame", {
                error: "Game not found or you do not have permission to edit it.",
                game: req.body
            });
        }

        return res.redirect(`/publisher/manage-games?updated=1`);

    } catch (error) {
        console.error("Error updating game:", error);
        return res.render("publisher/updateGame", {
            error: "Failed to update game due to server error.",
            game: req.body
        });
    }
};

exports.showPublisherStatsPage = async (req, res) => {
    try {
        const publisher = req.user.username;
        const games = await Game.find({ publishers: publisher });

        // 1. Summary numbers
        const totalGames = games.length;
        const revenue = games.reduce((sum, g) => sum + (g.price || 0), 0);
        const avgPrice = totalGames > 0 ? (revenue / totalGames).toFixed(2) : 0;

        // 2. Pie chart: Genre distribution
        const genreCount = {};
        games.forEach(g => {
            (g.genres || []).forEach(genre => {
                genreCount[genre] = (genreCount[genre] || 0) + 1;
            });
        });
        // FIX: Convert object to arrays
        const genreLabels = Object.keys(genreCount);
        const genreValues = Object.values(genreCount);

        // 3. Line chart: Release year trend
        const yearCount = {};
        games.forEach(g => {
            if (!g.release_date) return;
            // Assuming format "MMM DD, YYYY" or similar where year is last 4 chars
            const year = g.release_date.slice(-4);
            if (!isNaN(year)) {
                yearCount[year] = (yearCount[year] || 0) + 1;
            }
        });
        // FIX: Sort years so the line chart goes from old -> new
        const sortedYears = Object.keys(yearCount).sort();
        const yearLabels = sortedYears;
        const yearValues = sortedYears.map(year => yearCount[year]);

        // 4. Bar chart: Price distribution
        // Buckets: $0-5, $5-10, $10-20, $20+
        const priceDist = [0, 0, 0, 0];
        games.forEach(g => {
            const p = g.price || 0;
            if (p <= 5) priceDist[0]++;
            else if (p <= 10) priceDist[1]++;
            else if (p <= 20) priceDist[2]++;
            else priceDist[3]++;
        });

        const priceLabels = ["$0 - $5", "$5 - $10", "$10 - $20", "$20+"];
        const priceValues = priceDist;

        // Render
        res.render("publisher/stats", {
            revenue: revenue.toFixed(2), // Format revenue nicely
            totalGames,
            avgPrice,

            // Pass the arrays we just created
            genreLabels: JSON.stringify(genreLabels),
            genreValues: JSON.stringify(genreValues),

            yearLabels: JSON.stringify(yearLabels),
            yearValues: JSON.stringify(yearValues),

            priceLabels: JSON.stringify(priceLabels),
            priceValues: JSON.stringify(priceValues)
        });

    } catch (err) {
        console.error(err);
        res.render("publisher/stats", { error: "Failed to load stats." });
    }
};