require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const serverConfig = require("./config/serverConfig");
const path = require('path')
const app = express();

const { attachUserDataToView } = require("./middleware/authMiddleware.js");

const cookieParser = require("cookie-parser");

const exphbs = require("express-handlebars");

// Database connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Server Connected to Archie GameStore online database"))
  .catch((err) => console.error("Archie DB connection error:", err));

// Set up Handlebars view engine
app.engine(
  "hbs",
  exphbs.engine({
    extname: ".hbs",
    defaultLayout: "main",
    layoutsDir: path.join(__dirname, "views", "layouts"),
    helpers: {
      eq: (a, b) => a === b,
      includes: (array, value) => {
        if (!array) return false;
        if (Array.isArray(array)) {
          return array.includes(value);
        }
        return array === value;
      },
      buildQueryString: (query, page) => {
        const params = new URLSearchParams();
        params.append('page', page);

        // Add filters only if they have values
        if (query.search) params.append('search', query.search);
        if (query.genre) params.append('genre', query.genre);
        if (query.minPrice) params.append('minPrice', query.minPrice);
        if (query.maxPrice) params.append('maxPrice', query.maxPrice);

        // OS filters
        if (query.windows) params.append('windows', query.windows);
        if (query.mac) params.append('mac', query.mac);
        if (query.linux) params.append('linux', query.linux);

        // Category filters
        if (query.categories) {
          if (Array.isArray(query.categories)) {
            query.categories.forEach(cat => params.append('categories', cat));
          } else {
            params.append('categories', query.categories);
          }
        }

        return params.toString();
      },
      formatPrice: (price) => {
        // Convert to number and format to 2 decimal places
        const numPrice = parseFloat(price);
        return isNaN(numPrice) ? '0.00' : numPrice.toFixed(2);
      },
      formatPriceCents: (cents) => {
        const dollars = (cents || 0) / 100;
        return dollars.toFixed(2); // → "19.99"
      },
      eq:  (a, b) => a == b,
      gt:  (a, b) => a > b,
      gte: (a, b) => a >= b,
      lt:  (a, b) => a < b,
      lte: (a, b) => a <= b
    }
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());
app.use(attachUserDataToView);

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("EXIT");
  process.exit(0);
});

// Load routes
const homeRoutes = require("./routes/HomeRoute.js");
app.use("/archie-home", homeRoutes);
// Root route with role-based redirect
app.get("/", attachUserDataToView, (req, res) => {
  // Check if user is a publisher
  if (res.locals.isLoggedIn && res.locals.role === 'publisher') {
    return res.redirect("/publisher/home");
  }
  // Otherwise redirect to home
  res.redirect("/archie-home");
});

const gamesRoutes = require("./routes/GameRoute.js");
app.use("/", gamesRoutes);

const apiGameRoutes = require("./routes/ApiGameRoute.js");
app.use("/api/archie-game", apiGameRoutes);

const apiLoginRoutes = require("./routes/AuthRoutes.js");
app.use("/auth", apiLoginRoutes);

const wishlistRoutes = require("./routes/WishlistRoute.js");
app.use("/wishlist", wishlistRoutes);

const cartRoutes = require("./routes/CartRoute.js");
app.use("/cart", cartRoutes);

const userRoutes = require("./routes/UserRoute.js");
app.use("/user", userRoutes);

// Start server
app.listen(serverConfig.port, () => {
  console.log(`http://localhost:${serverConfig.port}/archie-game-store-all`);
});