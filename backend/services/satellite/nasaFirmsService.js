
const axios = require("axios");
const csv = require("csv-parser");
const { Readable } = require("stream");

const Observation = require("../../models/Observation");

// India bounding box: west, south, east, north
const INDIA_BOUNDS = "68,6,98,38";

const NASA_SOURCES = [
    "VIIRS_SNPP_NRT",
    "VIIRS_NOAA20_NRT",
    "VIIRS_NOAA21_NRT",
    "MODIS_NRT"
];

const fetchNASAData = async (source, dayRange = 1) => {
    const mapKey = process.env.NASA_FIRMS_MAP_KEY;

    if (!mapKey) {
        throw new Error("NASA_FIRMS_MAP_KEY is missing from backend/.env");
    }

    const url =
        `https://firms.modaps.eosdis.nasa.gov/api/area/csv/` +
        `${mapKey}/${source}/${INDIA_BOUNDS}/${dayRange}`;

    const response = await axios.get(url, {
        timeout: 60000,
        responseType: "text"
    });

    const rows = [];

    await new Promise((resolve, reject) => {
        const parser = csv();

        parser.on("data", (row) => rows.push(row));
        parser.on("end", resolve);
        parser.on("error", reject);

        Readable.from([response.data]).pipe(parser);
    });

    return rows;
};

const syncNASAObservations = async (dayRange = 1) => {
    const results = {
        fetched: 0,
        inserted: 0,
        duplicates: 0,
        errors: []
    };

    for (const source of NASA_SOURCES) {
        try {
            const rows = await fetchNASAData(source, dayRange);

            results.fetched += rows.length;

            for (const row of rows) {
                const latitude = Number(row.latitude);
                const longitude = Number(row.longitude);

                if (!Number.isFinite(latitude) ||
                    !Number.isFinite(longitude)) {
                    continue;
                }

                const acquiredAt = new Date(
                    `${row.acq_date}T${String(row.acq_time || "0")
                        .padStart(4, "0")
                        .slice(0, 2)}:${String(row.acq_time || "0")
                        .padStart(4, "0")
                        .slice(2, 4)}:00Z`
                );

                if (Number.isNaN(acquiredAt.getTime())) {
                    continue;
                }

                const sourceObservationId = [
                    source,
                    row.acq_date,
                    row.acq_time,
                    row.latitude,
                    row.longitude,
                    row.satellite
                ].join("_");

                try {
                    await Observation.create({
                        sourceObservationId,
                        source: "NASA_FIRMS",
                        satellite: row.satellite || null,
                        instrument: row.instrument || null,
                        acquiredAt,
                        location: {
                            type: "Point",
                            coordinates: [longitude, latitude]
                        },
                        confidence: row.confidence || null,
                        fireRadiativePower: Number.isFinite(Number(row.frp))
                            ? Number(row.frp)
                            : null,
                        originalProperties: row
                    });

                    results.inserted++;
                } catch (error) {
                    if (error.code === 11000) {
                        results.duplicates++;
                    } else {
                        throw error;
                    }
                }
            }
        } catch (error) {
            results.errors.push({
                source,
                message: error.message
            });
        }
    }

    return results;
};

module.exports = {
    syncNASAObservations
};
