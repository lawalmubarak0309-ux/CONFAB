import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Message = sequelize.define(
"Message",
{
id: {
type: DataTypes.UUID,
defaultValue: DataTypes.UUIDV4,
primaryKey: true
},

    conversationId: {
        type: DataTypes.UUID,
        allowNull: false
    },

    senderId: {
        type: DataTypes.UUID,
        allowNull: true
    },

    senderType: {
        type: DataTypes.ENUM("user", "ai"),
        allowNull: false
    },

    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
},
{
    tableName: "messages",
    timestamps: true
}

);

export default Message;