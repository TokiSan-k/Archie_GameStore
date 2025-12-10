const User = require("../models/users");
const Game = require("../models/games");
const { generatePdfBill } = require("../util/pdf");
const { sendEmailWithPdf } = require("../util/email");

const formatPrice = (cents) => (cents / 100).toFixed(2);

// Add game to cart
exports.addToCart = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in to add to cart" });
        }

        const { gameId, quantity } = req.body;
        const gameIdNum = parseInt(gameId);
        const qty = parseInt(quantity) || 1;

        // Check if game exists
        const game = await Game.findOne({ app_id: gameIdNum });
        if (!game) {
            return res.status(404).json({ success: false, message: "Game not found" });
        }

        const user = await User.findOne({ username: req.user.username });

        // Check if game already in cart
        const existingItem = user.cart.find(item => item.app_id === gameIdNum);

        if (existingItem) {
            res.json({ success: true, message: "Game already in cart", cartCount: user.cart.length });
            return;
        } else {
            user.cart.push({ app_id: gameIdNum, quantity: qty });
        }

        await user.save();

        res.json({ success: true, message: "Game added to cart", cartCount: user.cart.length });
    } catch (error) {
        console.error("Error adding to cart:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Remove game from cart
exports.removeFromCart = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in" });
        }

        const { gameId } = req.body;
        const gameIdNum = parseInt(gameId);

        const user = await User.findOne({ username: req.user.username });
        user.cart = user.cart.filter(item => item.app_id !== gameIdNum);
        await user.save();

        res.json({ success: true, message: "Game removed from cart", cartCount: user.cart.length });
    } catch (error) {
        console.error("Error removing from cart:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Update quantity in cart
exports.updateQuantity = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in" });
        }

        const { gameId, quantity } = req.body;
        const gameIdNum = parseInt(gameId);
        const qty = parseInt(quantity);

        if (qty < 1) {
            return exports.removeFromCart(req, res);
        }

        const user = await User.findOne({ username: req.user.username });
        const cartItem = user.cart.find(item => item.app_id === gameIdNum);

        if (cartItem) {
            cartItem.quantity = qty;
            await user.save();
        }

        res.json({ success: true, message: "Quantity updated" });
    } catch (error) {
        console.error("Error updating quantity:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Get cart page with games
exports.getCart = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.redirect("/auth/login");
        }

        const user = await User.findOne({ username: req.user.username });

        if (!user.cart || user.cart.length === 0) {
            return res.render("Cart", {
                cartItems: [],
                totalPrice: 0
            });
        }

        // Get all game IDs from cart
        const gameIds = user.cart.map(item => item.app_id);
        const games = await Game.find({ app_id: { $in: gameIds } }).lean();

        // Combine cart info with game details
        const cartItems = user.cart.map(cartItem => {
            const game = games.find(g => g.app_id === cartItem.app_id);
            return {
                ...game,
                quantity: cartItem.quantity,
                subtotal: (game?.price || 0) * cartItem.quantity
            };
        }).filter(item => item.app_id); // Filter out any missing games

        // Calculate total price
        const totalPrice = cartItems.reduce((sum, item) => sum + item.subtotal, 0);

        res.render("Cart", {
            cartItems,
            totalPrice: totalPrice.toFixed(2)
        });
    } catch (error) {
        console.error("Error fetching cart:", error);
        res.render("Cart", {
            cartItems: [],
            totalPrice: 0,
            error: "Error loading cart"
        });
    }
};

// Clear cart
exports.clearCart = async (req, res) => {
    try {
        if (!req.user || !req.user.username) {
            return res.status(401).json({ success: false, message: "Please log in" });
        }

        const user = await User.findOne({ username: req.user.username });
        user.cart = [];
        await user.save();

        res.json({ success: true, message: "Cart cleared" });
    } catch (error) {
        console.error("Error clearing cart:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getCheckout = async (req, res) => {
    try {
        if (!req.user?.userId) return res.redirect("/auth/login");

        const user = await User.findById(req.user.userId);
        if (!user) return res.redirect("/auth/login");

        if (!user.cart.length) return res.redirect("/cart");

        // Fetch games in cart
        const gameIds = user.cart.map(i => i.app_id);
        const games = await Game.find({ app_id: { $in: gameIds } }).lean();

        // Detect and remove already owned games
        const gamesToRemove = [];
        const validCartItems = [];
        let totalCents = 0;

        for (const item of user.cart) {
            const game = games.find(g => g.app_id === item.app_id);
            if (!game) continue;

            if (user.library.includes(item.app_id)) {
                gamesToRemove.push(game.name);
                continue; // skip — don't add to checkout
            }

            // Game is new → keep it
            const subtotal = (game.price * item.quantity) * 100;
            totalCents += subtotal;

            validCartItems.push({
                app_id: game.app_id,
                name: game.name,
                price: game.price,
                quantity: item.quantity,
                subtotal
            });
        }

        // If some games were removed → update user's cart in DB
        if (gamesToRemove.length > 0) {
            user.cart = user.cart.filter(item => 
                !gamesToRemove.includes(
                    games.find(g => g.app_id === item.app_id)?.name
                )
            );
            await user.save();
        }

        const insufficientBalance = user.balance < totalCents;

        res.render("purchase/Checkout", {
            user: user.toObject(),
            cartItems: validCartItems,
            total: totalCents,
            removedGames: gamesToRemove,
            insufficientBalance,
            pageTitle: "Checkout"
        });

    } catch (err) {
        console.error("Checkout error:", err);
        res.redirect("/cart");
    }
};

exports.processCheckout = async (req, res) => {
    try {
        const { billingEmail } = req.body;

        if (!req.user?.userId) return res.redirect("/auth/login");

        const user = await User.findById(req.user.userId).lean();
        if (!user || user.cart?.length === 0) return res.redirect("/cart");

        // Fetch all games in the user's cart
        const gameIds = user.cart.map(i => i.app_id);
        const games = await Game.find({ app_id: { $in: gameIds } });

        let realTotalCents = 0;
        const gamesToAdd = [];

        // Items formatted for PDF
        const cartItemsForInvoice = [];

        for (const item of user.cart) {
            const game = games.find(g => g.app_id === item.app_id);
            if (!game) continue;

            // Skip already-owned games
            if (user.library.includes(item.app_id)) continue;

            // Total cost increases by: game price * item.quantity
            const itemCostCents = (game.price * item.quantity) * 100;
            realTotalCents += itemCostCents;

            gamesToAdd.push(item.app_id);

            // Determine platform string
            const platformList = [];
            if (game.windows) platformList.push("Windows");
            if (game.mac) platformList.push("Mac");
            if (game.linux) platformList.push("Linux");

            cartItemsForInvoice.push({
                name: game.name,
                platform: platformList.join(" / ") || "N/A",
                price: game.price
            });
        }

        // No new games to purchase
        if (gamesToAdd.length === 0) {
            return res.redirect("/cart?msg=already_owned");
        }

        // Check if user has enough balance
        if (user.balance < realTotalCents) {
            return res.redirect("/cart/checkout?msg=insufficient");
        }

        // Deduct balance + add games + clear cart
        await User.findByIdAndUpdate(
            req.user.userId,
            {
                $inc: { balance: -realTotalCents },
                $addToSet: { library: { $each: gamesToAdd } },
                $set: { cart: [] }
            }
        );
        
        const pdfData = {
            name: user.name,
            userName: user.username,
            billingEmail: billingEmail || user.email,

            date: new Date().toLocaleDateString(),

            items: cartItemsForInvoice,

            subtotal: realTotalCents / 100,
            salesTax: 0,
            total: realTotalCents / 100
        };

        // Generate PDF
        const pdfBuffer = await generatePdfBill(pdfData);

        // Try sending email
        try {
            await sendEmailWithPdf(billingEmail || user.email, pdfBuffer);
        } catch (emailErr) {
            console.error("Email failed but purchase succeeded:", emailErr.message);
        }

        // Redirect success
        return res.redirect(`/user/home?msg=success&amount=${realTotalCents / 100}`);

    } catch (err) {
        console.error("Checkout failed:", err);
        return res.redirect("/cart/checkout?msg=error");
    }
};
