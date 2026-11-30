
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ["ADMIN", "DISTRICT_OFFICER"],
            default: "DISTRICT_OFFICER",
            required: true
        },

        state: {
            type: String,
            trim: true,
            default: null,
            required: function () {
                return this.role === "DISTRICT_OFFICER";
            }
        },

        district: {
            type: String,
            trim: true,
            default: null,
            required: function () {
                return this.role === "DISTRICT_OFFICER";
            }
        },

        approvalStatus: {
            type: String,
            enum: ["PENDING", "APPROVED", "REJECTED"],
            default: function () {
                return this.role === "ADMIN" ? "APPROVED" : "PENDING";
            }
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
