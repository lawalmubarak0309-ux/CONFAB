import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const UserSession = sequelize.define(
    "UserSession",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "users",
                key: "id"
            },
            onDelete: "CASCADE"
        },
        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        revokedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: null
        },
        userAgent: {
            type: DataTypes.STRING,
            allowNull: true
        },
        ipAddress: {
            type: DataTypes.STRING,
            allowNull: true
        }
    },
    {
        tableName: "user_sessions",
        timestamps: true,
        indexes: [
            {
                fields: ["userId"]
            }
        ]
    }
);

export default UserSession;