
import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import {
    setupTestDatabase,
    closeTestDatabase
} from "./testSetup.js";

let app;


let secondUser;

let firstToken;
let secondToken;

let aiConversationId;
let privateConversationId;

before(async () => {
    app = await setupTestDatabase();

    const firstResponse = await request(app)
        .post("/api/auth/register")
        .send({
            username: "aiuser1",
            email: "aiuser1@example.com",
            password: "Password123!"
        });

    const secondResponse = await request(app)
        .post("/api/auth/register")
        .send({
            username: "aiuser2",
            email: "aiuser2@example.com",
            password: "Password123!"
        });

    assert.equal(firstResponse.status, 201);
    assert.equal(secondResponse.status, 201);

    secondUser = secondResponse.body.data.user;

    firstToken = firstResponse.body.data.token;
    secondToken = secondResponse.body.data.token;

    const aiResponse = await request(app)
        .post("/api/ai/chat")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "Hello CONFAB AI"
        });

    assert.equal(aiResponse.status, 200);

    aiConversationId =
        aiResponse.body.data.conversationId;

    const privateResponse = await request(app)
    .post("/api/conversations")
    .set("Authorization", `Bearer ${firstToken}`)
    .send({
        conversationType: "private",
        recipientId: secondUser.id
    });

assert.equal(privateResponse.status, 201);

privateConversationId = privateResponse.body.data.id;
});

after(async () => {
    await closeTestDatabase();
});

test("An authenticated user can send a message to AI", async () => {
    const response = await request(app)
        .post("/api/ai/chat")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "What can you help me with?"
        });

    assert.equal(response.status, 200);
    assert.ok(response.body.data.aiResponse);
});

test("AI conversation history is accessible to its owner", async () => {
    const response = await request(app)
        .get(`/api/ai/history/${aiConversationId}`)
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body.data));
});

test("Another user cannot access someone else's AI history", async () => {
    const response = await request(app)
        .get(`/api/ai/history/${aiConversationId}`)
        .set("Authorization", `Bearer ${secondToken}`);

    assert.equal(response.status, 404);
});

test("A user cannot send an AI message without authentication", async () => {
    const response = await request(app)
        .post("/api/ai/chat")
        .send({
            content: "Hello AI"
        });

    assert.equal(response.status, 401);
});

test("A user cannot retrieve AI history without authentication", async () => {
    const response = await request(app)
        .get(`/api/ai/history/${aiConversationId}`);

    assert.equal(response.status, 401);
});

test("An empty AI message is rejected", async () => {
    const response = await request(app)
        .post("/api/ai/chat")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: ""
        });

    assert.equal(response.status, 400);
});

test("An invalid AI conversation ID is rejected", async () => {
    const response = await request(app)
        .get("/api/ai/history/not-a-valid-uuid")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});

test("A private conversation cannot be accessed through AI history", async () => {
    const response = await request(app)
        .get(`/api/ai/history/${privateConversationId}`)
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 404);
});