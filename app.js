require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const serverConfig = require("./config/serverConfig");
const path = require('path')
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const exphbs = require("express-handlebars");

// Database connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Server Connected to Archie GameStore online database"))
  .catch((err) => console.error("Airbnb DB connection error:", err));

// Set up Handlebars view engine

app.engine(
  "hbs",
  exphbs.engine({
    extname: ".hbs",
    layoutsDir: false,
  })
);

app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));


// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("EXIT");
  process.exit(0);
});

// Load routes
const homeRoutes = require("./routes/HomeRoute.js");
app.use("/archie-home", homeRoutes);
app.get("/", (req, res) => {
  res.redirect("/archie-home");
});

const gamesRoutes = require("./routes/GameRoute.js");
app.use("/", gamesRoutes);

const apiGameRoutes = require("./routes/ApiGameRoute.js");
app.use("/api/archie-game", apiGameRoutes);


// Start server
app.listen(serverConfig.port, () => {
  console.log(`Server running on port ${serverConfig.port}`);
});