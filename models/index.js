import User from "./userModel.js";
import Conversation from "./conversationModel.js";
import Message from "./messageModel.js";
import Block from "./blockModel.js";
import UserSession from "./userSessionModel.js";

User.hasMany(Conversation, {
    foreignKey: "createdBy",
    as: "createdConversations",
    onDelete: "CASCADE"
});

Conversation.belongsTo(User, {
    foreignKey: "createdBy",
    as: "creator"
});

User.hasMany(Conversation, {
    foreignKey: "recipientId",
    as: "receivedConversations"
});

Conversation.belongsTo(User, {
    foreignKey: "recipientId",
    as: "recipient",
    onDelete: "SET NULL"
});

Conversation.hasMany(Message, {
    foreignKey: "conversationId",
    as: "messages",
    onDelete: "CASCADE"
});

Message.belongsTo(Conversation, {
    foreignKey: "conversationId",
    as: "conversation"
});

User.hasMany(Message, {
    foreignKey: "senderId",
    as: "sentMessages"
});

Message.belongsTo(User, {
    foreignKey: "senderId",
    as: "sender",
    onDelete: "SET NULL"
});

User.hasMany(Block, {
    foreignKey: "blockerId",
    as: "blocksMade",
    onDelete: "CASCADE"
});

Block.belongsTo(User, {
    foreignKey: "blockerId",
    as: "blocker"
});

User.hasMany(Block, {
    foreignKey: "blockedId",
    as: "blocksReceived",
    onDelete: "CASCADE"
});

Block.belongsTo(User, {
    foreignKey: "blockedId",
    as: "blocked"
});

User.hasMany(UserSession, {
    foreignKey: "userId",
    as: "sessions",
    onDelete: "CASCADE"
});

UserSession.belongsTo(User, {
    foreignKey: "userId",
    as: "user"
});

export {
    User,
    Conversation,
    Message,
    Block,
    UserSession
};