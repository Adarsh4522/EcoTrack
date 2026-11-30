
const { syncNASAObservations } = require("../services/satellite/nasaFirmsService");

const syncNASA = async (req, res) => {
    try {
        const results = await syncNASAObservations(1);

        res.status(200).json({
            success: true,
            message: "NASA FIRMS synchronization completed",
            data: results
        });
    } catch (error) {
        console.error("NASA synchronization error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    syncNASA
};
