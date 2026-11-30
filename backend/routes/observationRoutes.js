

const express = require("express");

const {
    getObservations,
    getObservationById
} = require("../controllers/tempController");

const { syncNASA } = require("../controllers/satelliteController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Get all observations
router.get("/", getObservations);

// Get observation by ID
router.get("/:id", getObservationById);

// Manually synchronize NASA FIRMS observations (Admin only)
router.post(
    "/sync/nasa",
    protect,
    authorizeRoles("ADMIN"),
    syncNASA
);

module.exports = router;
