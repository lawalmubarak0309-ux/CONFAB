import "dotenv/config";
import Groq from "groq-sdk";

let groqClient = null;

const getGroqClient = () => {
    if (process.env.NODE_ENV === "test") {
        return groqClient;
    }

    if (!process.env.GROQ_API_KEY) {
        throw new Error(
            "GROQ_API_KEY is missing in environment variables"
        );
    }

    if (!groqClient) {
        groqClient = new Groq({
            apiKey: process.env.GROQ_API_KEY
        });
    }

    return groqClient;
};

export const setGroqClient = (client) => {
    if (process.env.NODE_ENV !== "test") {
        throw new Error(
            "Groq client replacement is only allowed during tests"
        );
    }

    groqClient = client;
};

export default getGroqClient;