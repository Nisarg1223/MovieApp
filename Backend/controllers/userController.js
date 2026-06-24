const User = require("../models/User");

// @POST /api/user/favorites
const addFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { movieId, title, poster, type } = req.body;

    const alreadyAdded = user.favorites.find((f) => f.movieId === movieId);
    if (alreadyAdded) return res.status(400).json({ message: "Already in favorites" });

    user.favorites.push({ movieId, title, poster, type });
    await user.save();
    res.json(user.favorites);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @DELETE /api/user/favorites/:movieId
const removeFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.favorites = user.favorites.filter((f) => f.movieId !== req.params.movieId);
    await user.save();
    res.json(user.favorites);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/user/favorites
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user.favorites);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/user/history
const addToHistory = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { movieId, title, poster, type } = req.body;

    // Remove if already exists then re-add at top
    user.watchHistory = user.watchHistory.filter((h) => h.movieId !== movieId);
    user.watchHistory.unshift({ movieId, title, poster, type });

    // Keep only last 20
    if (user.watchHistory.length > 20) user.watchHistory = user.watchHistory.slice(0, 20);

    await user.save();
    res.json(user.watchHistory);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/user/history
const getHistory = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user.watchHistory);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { addFavorite, removeFavorite, getFavorites, addToHistory, getHistory };