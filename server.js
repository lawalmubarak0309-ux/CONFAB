import "dotenv/config";

import app from "./app.js";
import { connectDB, sequelize } from "./config/database.js";

// Import models and their relationships
import "./models/index.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect to PostgreSQL
        await connectDB();

        // Create database tables if they do not exist
        await sequelize.sync();

        console.log("Database tables synchronized successfully!");

        // Start the Express server
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();