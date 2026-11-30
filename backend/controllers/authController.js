
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register a district officer
const registerUser = async (req, res) => {
    try {
        const { name, email, password, state, district } = req.body;

        if (!name || !email || !password || !state || !district) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "DISTRICT_OFFICER",
            state,
            district,
            approvalStatus: "PENDING",
            isActive: true
        });

        res.status(201).json({
            success: true,
            message: "Registration successful. Your account is pending administrator approval.",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                state: user.state,
                district: user.district,
                approvalStatus: user.approvalStatus
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// Login user
const loginUser = async (req, res) => {
    try {
console.log("LOGIN CONTENT TYPE:", req.headers["content-type"]);
console.log("LOGIN REQUEST BODY:", req.body);

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive"
            });
        }

        if (user.role === "DISTRICT_OFFICER") {
    if (user.approvalStatus === "PENDING") {
        return res.status(403).json({
            success: false,
            message: "Your registration is pending administrator approval."
        });
    }

    if (user.approvalStatus === "REJECTED") {
        return res.status(403).json({
            success: false,
            message: "Your registration has been rejected. Please contact the administrator."
        });
    }
}


        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                state: user.state,
                district: user.district,
                approvalStatus: user.approvalStatus
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all registered district officers
const getRegisteredOfficers = async (req, res) => {
    try {
        const officers = await User.find({
            role: "DISTRICT_OFFICER"
        })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: officers.length,
            data: officers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Approve or reject a district officer
const updateOfficerApproval = async (req, res) => {
    try {
        const { id } = req.params;
        const { approvalStatus } = req.body;

        if (!["APPROVED", "REJECTED"].includes(approvalStatus)) {
            return res.status(400).json({
                success: false,
                message: "Approval status must be APPROVED or REJECTED"
            });
        }

        const officer = await User.findOne({
            _id: id,
            role: "DISTRICT_OFFICER"
        });

        if (!officer) {
            return res.status(404).json({
                success: false,
                message: "District officer not found"
            });
        }

        officer.approvalStatus = approvalStatus;
        officer.isActive = approvalStatus === "APPROVED";

        await officer.save();

        res.status(200).json({
            success: true,
            message: `District officer ${approvalStatus.toLowerCase()} successfully`,
            data: {
                id: officer._id,
                name: officer.name,
                email: officer.email,
                state: officer.state,
                district: officer.district,
                approvalStatus: officer.approvalStatus,
                isActive: officer.isActive
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getRegisteredOfficers,
    updateOfficerApproval
};
