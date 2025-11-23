require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const serverConfig = require("./config/serverConfig.js");
const path = require('path')
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const exphbs = require("express-handlebars");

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
app.use("/", homeRoutes);

// Start server
app.listen(serverConfig.port, () => {
  console.log(`Server running on port ${serverConfig.port}`);
});