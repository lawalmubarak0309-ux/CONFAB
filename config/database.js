import "dotenv/config";
import { Sequelize } from "sequelize";

const isTestEnvironment = process.env.NODE_ENV === "test";

const databaseName = isTestEnvironment
    ? process.env.TEST_DB_NAME
    : process.env.DB_NAME;

if (!databaseName) {
    throw new Error("Database name is missing");
}

if (
    isTestEnvironment &&
    databaseName !== "confab_test_db"
) {
    throw new Error(
        "Tests are only allowed to use confab_test_db"
    );
}

const sequelize = new Sequelize(
    databaseName,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        dialect: "postgres",
        logging: false
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();

        console.log(
            `PostgreSQL connected successfully to ${databaseName}!`
        );
    } catch (error) {
        console.error(
            "PostgreSQL connection failed:",
            error.message
        );

        throw error;
    }
};

export { sequelize, connectDB };