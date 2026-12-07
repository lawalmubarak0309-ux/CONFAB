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

let firstUserToken;
let secondUserToken;
let thirdUserToken;

let privateConversationId;
before(async () => {
    app = await setupTestDatabase();

    const firstUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "conversation_user1",
            email: "conversation1@example.com",
            password: "TestPassword1!"
        });

    const secondUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "conversation_user2",
            email: "conversation2@example.com",
            password: "TestPassword2!"
        });

    const thirdUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "conversation_user3",
            email: "conversation3@example.com",
            password: "TestPassword3!"
        });

    assert.equal(firstUser.status, 201);
    assert.equal(secondUser.status, 201);
    assert.equal(thirdUser.status, 201);

    firstUserId = firstUser.body.data.user.id;
    secondUserId = secondUser.body.data.user.id;

    firstUserToken = firstUser.body.data.token;
    secondUserToken = secondUser.body.data.token;
    thirdUserToken = thirdUser.body.data.token;

    assert.ok(firstUserToken);
    assert.ok(secondUserToken);
    assert.ok(thirdUserToken);

    const conversation = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${firstUserToken}`)
        .send({
            conversationType: "private",
            recipientId: secondUserId
        });

    assert.equal(conversation.status, 201);

    privateConversationId = conversation.body.data.id;
});

after(async () => {
    await closeTestDatabase();
});
test("should retrieve a specific conversation for its creator", async () => {
    const response = await request(app)
        .get(`/api/conversations/${privateConversationId}`)
        .set("Authorization", `Bearer ${firstUserToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.id, privateConversationId);
});
test("should prevent an unrelated user from accessing a private conversation", async () => {
    const response = await request(app)
        .get(`/api/conversations/${privateConversationId}`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

    assert.equal(response.status, 404);
});

test("should return an existing private conversation instead of creating a duplicate", async () => {
    const response = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${secondUserToken}`)
        .send({
            conversationType: "private",
            recipientId: firstUserId
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.id, privateConversationId);
});

test("should reject a private conversation without a recipient", async () => {
    const response = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${firstUserToken}`)
        .send({
            conversationType: "private"
        });

    assert.equal(response.status, 400);
});

test("should prevent a user from creating a conversation with themselves", async () => {
    const response = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${firstUserToken}`)
        .send({
            conversationType: "private",
            recipientId: firstUserId
        });

    console.log("Self-conversation response:", response.status, response.body);

    assert.equal(response.status, 400);
});

test("should reject a conversation with a nonexistent recipient", async () => {
    const response = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${firstUserToken}`)
        .send({
            conversationType: "private",
            recipientId: "00000000-0000-4000-8000-000000000000"
        });

    assert.equal(response.status, 404);
});

test("should reject an invalid conversation type", async () => {
    const response = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${firstUserToken}`)
        .send({
            conversationType: "group",
            recipientId: secondUserId
        });

    assert.equal(response.status, 400);
});

test("should reject conversation creation without authentication", async () => {
    const response = await request(app)
        .post("/api/conversations")
        .send({
            conversationType: "private",
            recipientId: secondUserId
        });

    assert.equal(response.status, 401);
});

test("should reject conversation retrieval without authentication", async () => {
    const response = await request(app)
        .get(`/api/conversations/${privateConversationId}`);

    assert.equal(response.status, 401);
});

test("should reject conversation list retrieval without authentication", async () => {
    const response = await request(app)
        .get("/api/conversations");

    assert.equal(response.status, 401);
});

test("should prevent a user from starting a conversation with someone who blocked them", async () => {
    const blockResponse = await request(app)
        .post(`/api/blocks/${firstUserId}`)
        .set("Authorization", `Bearer ${secondUserToken}`);

    console.log("Block response:", blockResponse.status, blockResponse.body);

    assert.equal(blockResponse.status, 201);

    const response = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${firstUserToken}`)
        .send({
            conversationType: "private",
            recipientId: secondUserId
        });

    console.log("Conversation response:", response.status, response.body);

    assert.equal(response.status, 403);
});