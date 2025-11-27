// import.js
const fs = require("fs");
const { MongoClient } = require("mongodb");
const JSONStream = require("JSONStream");

// 1. MongoDB Atlas Connection
const uri = "mongodb+srv://frinx019:frin1903@cluster0.riips5h.mongodb.net/archiegameDB?retryWrites=true&w=majority&appName=Cluster0"; // <---- PUT YOUR URI
const client = new MongoClient(uri);

async function run() {
  await client.connect();
  const db = client.db("archiegameDB");

  console.log("Connected to MongoDB…");


  // 2. Collection references

  const coreCol = db.collection("games_core");
  const descCol = db.collection("game_descriptions");
  const mediaCol = db.collection("game_media");
  const langCol = db.collection("game_languages");
  const pkgCol = db.collection("game_packages");
  const tagCol = db.collection("game_tags");


  // 3. Batch settings

  const BATCH_SIZE = 300;

  let coreBatch = [];
  let descBatch = [];
  let mediaBatch = [];
  let langBatch = [];
  let pkgBatch = [];
  let tagBatch = [];

  async function flushBatches() {
    if (coreBatch.length) await coreCol.insertMany(coreBatch);
    if (descBatch.length) await descCol.insertMany(descBatch);
    if (mediaBatch.length) await mediaCol.insertMany(mediaBatch);
    if (langBatch.length) await langCol.insertMany(langBatch);
    if (pkgBatch.length) await pkgCol.insertMany(pkgBatch);
    if (tagBatch.length) await tagCol.insertMany(tagBatch);

    coreBatch = [];
    descBatch = [];
    mediaBatch = [];
    langBatch = [];
    pkgBatch = [];
    tagBatch = [];
  }

  // 4. Stream JSON from file
  const FILE_PATH = "./games.json"; 

  const stream = fs
    .createReadStream(FILE_PATH, { encoding: "utf8" })
    .pipe(JSONStream.parse("*"));

  let count = 0;

  stream.on("data", async (game) => {
    count++;

    // ----- CORE -----
    coreBatch.push({
      app_id: game.app_id,
      name: game.name,
      release_date: game.release_date,
      required_age: game.required_age,
      price: game.price,
      dlc_count: game.dlc_count,
      windows: game.windows,
      mac: game.mac,
      linux: game.linux,
      metacritic_score: game.metacritic_score,
      achievements: game.achievements,
      recommendations: game.recommendations,
      positive: game.positive,
      negative: game.negative,
      estimated_owners: game.estimated_owners,
      categories: game.categories,
      genres: game.genres
    });

    // ----- DESCRIPTIONS -----
    descBatch.push({
      app_id: game.app_id,
      detailed_description: game.detailed_description,
      about_the_game: game.about_the_game,
      short_description: game.short_description,
      reviews: game.reviews,
      notes: game.notes
    });

    // ----- MEDIA -----
    mediaBatch.push({
      app_id: game.app_id,
      header_image: game.header_image,
      screenshots: game.screenshots,
      movies: game.movies
    });

    // ----- LANGUAGES -----
    langBatch.push({
      app_id: game.app_id,
      supported_languages: game.supported_languages,
      full_audio_languages: game.full_audio_languages
    });

    // ----- PACKAGES -----
    pkgBatch.push({
      app_id: game.app_id,
      packages: game.packages
    });

    // ----- TAGS -----
    tagBatch.push({
      app_id: game.app_id,
      tags: game.tags
    });

    // Flush every 300 items
    if (count % BATCH_SIZE === 0) {
      console.log(`Inserted ${count} records...`);
      await flushBatches();
    }
  });

  stream.on("end", async () => {
    console.log("Final flush...");
    await flushBatches();

    console.log("Import Completed Successfully!");
    console.log("Total Documents Imported:", count);

    await client.close();
  });

  stream.on("error", (err) => {
    console.error("Error while streaming:", err);
  });
}

run().catch((err) => console.error(err));