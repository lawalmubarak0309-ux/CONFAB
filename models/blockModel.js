import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Block = sequelize.define(
    "Block",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        blockerId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "users",
                key: "id"
            },
            onDelete: "CASCADE"
        },
        blockedId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: "users",
                key: "id"
            },
            onDelete: "CASCADE"
        }
    },
    {
        tableName: "blocks",
        timestamps: true,
        updatedAt: false,
        indexes: [
            {
                unique: true,
                fields: ["blockerId", "blockedId"]
            }
        ],
        validate: {
            cannotBlockSelf() {
                if (this.blockerId === this.blockedId) {
                    throw new Error("You cannot block yourself");
                }
            }
        }
    }
);

export default Block;