import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import {
    setupTestDatabase,
    closeTestDatabase
} from "./testSetup.js";

let app;
let firstUser;
let secondUser;
let firstToken;
let secondToken;
let privateConversation;
let sentMessage;

before(async () => {
    app = await setupTestDatabase();

    const firstResponse = await request(app)
        .post("/api/auth/register")
        .send({
            username: "security_user1",
            email: "security1@example.com",
            password: "TestPassword1!"
        });

    const secondResponse = await request(app)
        .post("/api/auth/register")
        .send({
            username: "security_user2",
            email: "security2@example.com",
            password: "TestPassword2!"
        });

    assert.equal(firstResponse.status, 201);
    assert.equal(secondResponse.status, 201);

    firstUser = firstResponse.body.data.user;
    secondUser = secondResponse.body.data.user;

    firstToken = firstResponse.body.data.token;
    secondToken = secondResponse.body.data.token;

    const conversationResponse = await request(app)
        .post("/api/conversations")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            conversationType: "private",
            recipientId: secondUser.id
        });

    assert.equal(conversationResponse.status, 201);

    privateConversation = conversationResponse.body.data;

    const messageResponse = await request(app)
        .post(`/api/messages/${privateConversation.id}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "Initial security test message"
        });

    assert.equal(messageResponse.status, 201);

    sentMessage = messageResponse.body.data;

    const blockResponse = await request(app)
        .post(`/api/blocks/${firstUser.id}`)
        .set("Authorization", `Bearer ${secondToken}`);

    assert.equal(blockResponse.status, 201);
});

after(async () => {
    await closeTestDatabase();
});

test("A blocked user cannot send messages in an existing private conversation", async () => {
    const response = await request(app)
        .post(`/api/messages/${privateConversation.id}`)
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            content: "Message after being blocked"
        });

    assert.equal(response.status, 403);
});

test("A user cannot send messages without authentication", async () => {
    const response = await request(app)
        .post(`/api/messages/${privateConversation.id}`)
        .send({
            content: "Unauthenticated message"
        });

    assert.equal(response.status, 401);
});

test("A user cannot retrieve messages without authentication", async () => {
    const response = await request(app)
        .get(`/api/messages/${privateConversation.id}`);

    assert.equal(response.status, 401);
});

test("A user cannot mark a message as read without authentication", async () => {
    const response = await request(app)
        .patch(`/api/messages/${sentMessage.id}/read`);

    assert.equal(response.status, 401);
});