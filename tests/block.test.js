import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import {
    setupTestDatabase,
    closeTestDatabase
} from "./testSetup.js";
let app;
let firstToken;
let secondUserId;

before(async () => {
    app = await setupTestDatabase();

    const firstUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "block_test_user1",
            email: "block_test1@example.com",
            password: "TestPassword1!"
        });

    const secondUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "block_test_user2",
            email: "block_test2@example.com",
            password: "TestPassword1!"
        });

    assert.equal(firstUser.status, 201);
    assert.equal(secondUser.status, 201);

    firstToken = firstUser.body.data.token;
    secondUserId = secondUser.body.data.user.id;

    const blockResponse = await request(app)
        .post(`/api/blocks/${secondUserId}`)
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(blockResponse.status, 201);
});

after(async () => {
    await closeTestDatabase();
});

test("should unblock a user successfully", async () => {
    const response = await request(app)
        .delete(`/api/blocks/${secondUserId}`)
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.status, 200);
    assert.equal(response.body.data.blockedId, secondUserId);
    assert.equal(response.body.data.unblocked, true);
});
test("should confirm that the user is no longer blocked", async () => {
    const response = await request(app)
        .get(`/api/blocks/${secondUserId}/status`)
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data.isBlocked, false);
});
test("should reject unblocking a user who is not blocked", async () => {
    const response = await request(app)
        .delete(`/api/blocks/${secondUserId}`)
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 404);
});

test("should reject blocking without authentication", async () => {
    const response = await request(app)
        .post(`/api/blocks/${secondUserId}`);

    assert.equal(response.status, 401);
});

test("should reject unblocking without authentication", async () => {
    const response = await request(app)
        .delete(`/api/blocks/${secondUserId}`);

    assert.equal(response.status, 401);
});

test("should reject retrieving blocked users without authentication", async () => {
    const response = await request(app)
        .get("/api/blocks");

    assert.equal(response.status, 401);
});
test("should reject checking block status without authentication", async () => {
    const response = await request(app)
        .get(`/api/blocks/${secondUserId}/status`);

    assert.equal(response.status, 401);
});