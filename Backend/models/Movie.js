const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "Description not available" },
    poster: { type: String, default: "" },
    movieId: { type: String, required: true, unique: true },
    releaseDate: { type: String, default: "" },
    trailerLink: { type: String, default: "" },
    genre: [{ type: String }],
    category: {
      type: String,
      enum: ["movie", "tv", "trending", "popular"],
      default: "movie",
    },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);