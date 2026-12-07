import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const User = sequelize.define(
    "User",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },

        username: {
            type: DataTypes.STRING(30),
            allowNull: false,
            unique: true
        },

        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },

        password: {
            type: DataTypes.STRING,
            allowNull: false
        },

        firstName: {
            type: DataTypes.STRING(50),
            allowNull: true
        },

        lastName: {
            type: DataTypes.STRING(50),
            allowNull: true
        },

        dateOfBirth: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },

        phoneNumber: {
            type: DataTypes.STRING(20),
            allowNull: true
        },

        bio: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        profilePicture: {
            type: DataTypes.STRING,
            allowNull: true
        }
    },
    {
        tableName: "users",
        timestamps: true
    }
);

export default User;