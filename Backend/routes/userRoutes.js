const express = require("express");
const router = express.Router();
const {
  addFavorite, removeFavorite, getFavorites,
  addToHistory, getHistory,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

router.get("/favorites", protect, getFavorites);
router.post("/favorites", protect, addFavorite);
router.delete("/favorites/:movieId", protect, removeFavorite);
router.get("/history", protect, getHistory);
router.post("/history", protect, addToHistory);

module.exports = router;