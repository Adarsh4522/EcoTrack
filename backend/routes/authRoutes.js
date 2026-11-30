
const express = require("express");

const {
    registerUser,
    loginUser,
    getRegisteredOfficers,
    updateOfficerApproval
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin-only officer management routes
router.get(
    "/officers",
    protect,
    authorizeRoles("ADMIN"),
    getRegisteredOfficers
);

router.patch(
    "/officers/:id/approve",
    protect,
    authorizeRoles("ADMIN"),
    updateOfficerApproval
);

module.exports = router;
