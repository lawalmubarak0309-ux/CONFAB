import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import {
    setupTestDatabase,
    closeTestDatabase
} from "./testSetup.js";

let app;
let authToken;
let thirdUserToken;
let aiConversationId;

before(async () => {
    app = await setupTestDatabase();

    const firstUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "ai_test_user",
            email: "ai_test@example.com",
            password: "TestPassword1!"
        });

    assert.equal(firstUser.status, 201);
    authToken = firstUser.body.data.token;

    const secondUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "ai_test_user2",
            email: "ai_test2@example.com",
            password: "TestPassword2!"
        });

    assert.equal(secondUser.status, 201);
    thirdUserToken = secondUser.body.data.token;
});

after(async () => {
    await closeTestDatabase();
});

test("should send a message to the CONFAB AI assistant", async () => {
    const response = await request(app)
        .post("/api/ai/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
            content: "Hello CONFAB AI"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);

    assert.equal(
        response.body.message,
        "AI response generated successfully"
    );

    assert.ok(response.body.data.conversationId);

    assert.equal(
        response.body.data.userMessage,
        "Hello CONFAB AI"
    );

    assert.equal(
        response.body.data.aiResponse,
        "Hello! I am CONFAB AI. How can I help you?"
    );

    aiConversationId = response.body.data.conversationId;
});

test("should continue an existing AI conversation", async () => {
    const response = await request(app)
        .post("/api/ai/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
            content: "Can you help me understand backend development?",
            conversationId: aiConversationId
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);

    assert.equal(
        response.body.data.conversationId,
        aiConversationId
    );

    assert.equal(
        response.body.data.userMessage,
        "Can you help me understand backend development?"
    );

    assert.equal(
        response.body.data.aiResponse,
        "Hello! I am CONFAB AI. How can I help you?"
    );
});

test("should retrieve AI conversation history", async () => {
    const response = await request(app)
        .get(`/api/ai/history/${aiConversationId}`)
        .set("Authorization", `Bearer ${authToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.ok(Array.isArray(response.body.data));

    assert.ok(response.body.data.length >= 4);

    assert.ok(
        response.body.data.some(
            message => message.content === "Hello CONFAB AI"
        )
    );
});

test("should prevent another user from accessing AI conversation history", async () => {
    const response = await request(app)
        .get(`/api/ai/history/${aiConversationId}`)
        .set("Authorization", `Bearer ${thirdUserToken}`);

    assert.equal(response.status, 404);
});

test("should reject AI chat without authentication", async () => {
    const response = await request(app)
        .post("/api/ai/chat")
        .send({
            content: "Hello AI"
        });

    assert.equal(response.status, 401);
});

test("should reject AI history access without authentication", async () => {
    const response = await request(app)
        .get(`/api/ai/history/${aiConversationId}`);

    assert.equal(response.status, 401);
});

test("should reject an empty AI message", async () => {
    const response = await request(app)
        .post("/api/ai/chat")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
            content: ""
        });
        assert.equal(response.status, 400);
});