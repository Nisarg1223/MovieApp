const express = require("express");
const router = express.Router();
const { getAllUsers, banUser, deleteUser } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

router.get("/users", protect, adminOnly, getAllUsers);
router.put("/users/:id/ban", protect, adminOnly, banUser);
router.delete("/users/:id", protect, adminOnly, deleteUser);

module.exports = router;