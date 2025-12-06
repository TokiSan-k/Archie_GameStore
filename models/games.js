const mongoose = require("mongoose");


const PackageSubSchema = new mongoose.Schema({
  text: { type: String },
  description: { type: String },
  price: { type: Number }
});

const PackageSchema = new mongoose.Schema({
  title: { type: String },
  description: { type: String },
  subs: [PackageSubSchema]
});

const GameSchema = new mongoose.Schema(
  {
    app_id: { type: Number, required: true, unique: true },
    name: { type: String },
    release_date: { type: String },
    required_age: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    dlc_count: { type: Number, default: 0 },

    detailed_description: { type: String },
    about_the_game: { type: String },
    short_description: { type: String },

    reviews: { type: String },

    header_image: { type: String },
    website: { type: String },

    support_url: { type: String },
    support_email: { type: String },

    windows: { type: Boolean, default: false },
    mac: { type: Boolean, default: false },
    linux: { type: Boolean, default: false },

    metacritic_score: { type: Number, default: 0 },
    metacritic_url: { type: String },

    achievements: { type: Number, default: 0 },
    recommendations: { type: Number, default: 0 },

    notes: { type: String },

    supported_languages: [{ type: String }],
    full_audio_languages: [{ type: String }],

    packages: [PackageSchema],

    developers: [{ type: String }],
    publishers: [{ type: String }],
    categories: [{ type: String }],
    genres: [{ type: String }],

    screenshots: [{ type: String }],
    movies: [{ type: String }],

    user_score: { type: Number, default: 0 },
    score_rank: { type: String },

    positive: { type: Number, default: 0 },
    negative: { type: Number, default: 0 },

    estimated_owners: { type: String },

    average_playtime_forever: { type: Number },
    average_playtime_2weeks: { type: Number },
    median_playtime_forever: { type: Number },
    median_playtime_2weeks: { type: Number },

    peak_ccu: { type: Number },

    tags: [{ type: String }]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Game", GameSchema);