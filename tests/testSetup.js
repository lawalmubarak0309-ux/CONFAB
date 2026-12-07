import "dotenv/config";

process.env.NODE_ENV = "test";

const testDatabaseName = process.env.TEST_DB_NAME;

if (testDatabaseName !== "confab_test_db") {
    throw new Error(
        "Tests must use the separate confab_test_db database"
    );
}

process.env.JWT_SECRET =
    "confab_test_secret_key_for_testing";

let app;
let sequelize;

const mockGroqClient = {
    chat: {
        completions: {
            create: async () => ({
                choices: [
                    {
                        message: {
                            content:
                                "Hello! I am CONFAB AI. How can I help you?"
                        }
                    }
                ]
            })
        }
    }
};

export const setupTestDatabase = async () => {
    const databaseModule = await import(
        "../config/database.js"
    );

    const groqModule = await import(
        "../config/groq.js"
    );

    await import("../models/index.js");

    groqModule.setGroqClient(mockGroqClient);

    const appModule = await import("../app.js");

    sequelize = databaseModule.sequelize;
    app = appModule.default;

    try {
        await databaseModule.connectDB();

        const [databaseRows] = await sequelize.query(
            "SELECT current_database() AS database_name"
        );

        const actualDatabaseName =
            databaseRows[0].database_name;

        if (actualDatabaseName !== "confab_test_db") {
            throw new Error(
                "Safety check failed: refusing to modify a database other than confab_test_db"
            );
        }

        await sequelize.sync({
            force: true
        });

        console.log(
            "CONFAB test database is ready!"
        );

        return app;

    } catch (error) {
        if (sequelize) {
            await sequelize.close().catch(() => {});
            sequelize = null;
        }

        app = null;

        throw error;
    }
};

export const closeTestDatabase = async () => {
    if (sequelize) {
        await sequelize.close();
        sequelize = null;
    }

    app = null;
};

export const getTestApp = () => {
    if (!app) {
        throw new Error(
            "Test application has not been initialized"
        );
    }

    return app;
};