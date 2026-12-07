import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import {
    setupTestDatabase,
    closeTestDatabase
} from "./testSetup.js";

let app;

let firstUserId;
let secondUserId;


let firstToken;
let secondToken;
let thirdToken;

let conversationId;
let messageId;
before(async () => {
    app = await setupTestDatabase();

    const firstUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "message_user1",
            email: "message1@example.com",
            password: "TestPassword1!"
        });

    const secondUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "message_user2",
            email: "message2@example.com",
            password: "TestPassword2!"
        });

    const thirdUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "message_user3",
            email: "message3@example.com",
            password: "TestPassword3!"
        });

    assert.equal(firstUser.status, 201);
    assert.equal(secondUser.status, 201);
    assert.equal(thirdUser.status, 201);

    firstUserId = firstUser.body.data.user.id;
    secondUserId = secondUser.body.data.user.id;
    

    firstToken = firstUser.body.data.token;
    secondToken = secondUser.body.data.token;
    thirdToken = thirdUser.body.data.token;

    const conversation = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            conversationType: "private",
            recipientId: secondUserId
        });

    assert.equal(conversation.status, 201);

    conversationId = conversation.body.data.id;

    const message = await request(app)
        .post(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "Hello, how are you?"
        });

    assert.equal(message.status, 201);

    messageId = message.body.data.id;
});

after(async () => {
    await closeTestDatabase();
});
test("should send a message successfully", async () => {
    const response = await request(app)
        .post(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "This is another CONFAB message"
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Message sent successfully");
    assert.equal(response.body.data.content, "This is another CONFAB message");
    assert.equal(response.body.data.senderId, firstUserId);
});

test("should reject a message without content", async () => {
    const response = await request(app)
        .post(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({});

    assert.equal(response.status, 400);
});

test("should reject message content that is not a string", async () => {
    const response = await request(app)
        .post(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: 12345
        });

    assert.equal(response.status, 400);
});

test("should reject an empty message", async () => {
    const response = await request(app)
        .post(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: ""
        });

    assert.equal(response.status, 400);
});

test("should reject a message containing only spaces", async () => {
    const response = await request(app)
        .post(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "     "
        });

    assert.equal(response.status, 400);
});

test("should reject a message exceeding 5000 characters", async () => {
    const response = await request(app)
        .post(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "a".repeat(5001)
        });

    assert.equal(response.status, 400);
});

test("should reject an invalid conversation ID when sending a message", async () => {
    const response = await request(app)
        .post("/api/messages/not-a-valid-uuid")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "Hello"
        });

    assert.equal(response.status, 400);
});
test("should retrieve messages in a conversation", async () => {
    const response = await request(app)
        .get(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Messages retrieved successfully");
    assert.ok(Array.isArray(response.body.data));
    assert.ok(response.body.data.length >= 1);
});

test("should allow the recipient to retrieve conversation messages", async () => {
    const response = await request(app)
        .get(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${secondToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.ok(Array.isArray(response.body.data));
});

test("should prevent an unrelated user from retrieving conversation messages", async () => {
    const response = await request(app)
        .get(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${thirdToken}`);

    assert.equal(response.status, 404);
});

test("should reject an invalid conversation ID when retrieving messages", async () => {
    const response = await request(app)
        .get("/api/messages/not-a-valid-uuid")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});

test("should allow the recipient to retrieve conversation messages", async () => {
    const response = await request(app)
        .get(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${secondToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.ok(Array.isArray(response.body.data));
});

test("should prevent an unrelated user from retrieving conversation messages", async () => {
    const response = await request(app)
        .get(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${thirdToken}`);

    assert.equal(response.status, 404);
});

test("should reject an invalid conversation ID when retrieving messages", async () => {
    const response = await request(app)
        .get("/api/messages/not-a-valid-uuid")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});
test("should reject sending a message without authentication", async () => {
    const response = await request(app)
        .post(`/api/messages/${conversationId}`)
        .send({
            content: "Hello"
        });

    assert.equal(response.status, 401);
});

test("should reject retrieving messages without authentication", async () => {
    const response = await request(app)
        .get(`/api/messages/${conversationId}`);

    assert.equal(response.status, 401);
});

test("should reject marking a message as read without authentication", async () => {
    const response = await request(app)
        .patch(`/api/messages/${messageId}/read`);

    assert.equal(response.status, 401);
});
test("should prevent sending messages when a block exists", async () => {
    const blockResponse = await request(app)
        .post(`/api/blocks/${firstUserId}`)
        .set("Authorization", `Bearer ${secondToken}`);

    assert.equal(blockResponse.status, 201);

    const response = await request(app)
        .post(`/api/messages/${conversationId}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "This message should be rejected"
        });

    assert.equal(response.status, 403);
});
