import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Conversation = sequelize.define(
    "Conversation",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },

        createdBy: {
            type: DataTypes.UUID,
            allowNull: false
        },

        recipientId: {
            type: DataTypes.UUID,
            allowNull: true
        },

        conversationType: {
            type: DataTypes.ENUM("private", "ai"),
            allowNull: false
        },

        title: {
            type: DataTypes.STRING,
            allowNull: true
        }
    },
    {
        tableName: "conversations",
        timestamps: true
    }
);

export default Conversation;