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

before(async () => {
    app = await setupTestDatabase();

    const firstUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "user_test1",
            email: "user1@example.com",
            password: "TestPassword1!"
        });

    const secondUser = await request(app)
        .post("/api/auth/register")
        .send({
            username: "user_test2",
            email: "user2@example.com",
            password: "TestPassword2!"
        });

    assert.equal(firstUser.status, 201);
    assert.equal(secondUser.status, 201);

    firstUserId = firstUser.body.data.user.id;
    secondUserId = secondUser.body.data.user.id;

    firstToken = firstUser.body.data.token;
    
});

after(async () => {
    await closeTestDatabase();
});
test("should report a new username as available", async () => {
    const response = await request(app)
        .get("/api/users/check-username")
        .query({
            username: "available_user"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.available, true);
});

test("should report an existing username as unavailable", async () => {
    const response = await request(app)
        .get("/api/users/check-username")
        .query({
            username: "user_test2"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data.available, false);
    assert.equal(response.body.message, "Username is already taken");
});

test("should reject username availability checks without a username", async () => {
    const response = await request(app)
        .get("/api/users/check-username")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});

test("should reject an invalid username format", async () => {
    const response = await request(app)
        .get("/api/users/check-username")
        .query({
            username: "ab"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});
test("should report a new email as available", async () => {
    const response = await request(app)
        .get("/api/users/check-email")
        .query({
            email: "available@example.com"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data.available, true);
});

test("should report an existing email as unavailable", async () => {
    const response = await request(app)
        .get("/api/users/check-email")
        .query({
            email: "user2@example.com"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data.available, false);
    assert.equal(response.body.message, "Email is already registered");
});

test("should reject an invalid email address", async () => {
    const response = await request(app)
        .get("/api/users/check-email")
        .query({
            email: "invalid-email"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});

test("should reject email availability checks without an email", async () => {
    const response = await request(app)
        .get("/api/users/check-email")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});
test("should retrieve the logged-in user's profile", async () => {
    const response = await request(app)
        .get("/api/users/me")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Profile retrieved successfully");
    assert.equal(response.body.data.id, firstUserId);
    assert.equal(response.body.data.username, "user_test1");

    assert.equal(
        Object.hasOwn(response.body.data, "password"),
        false
    );
});

test("should update the logged-in user's profile", async () => {
    const response = await request(app)
        .patch("/api/users/me")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            firstName: "Test",
            lastName: "User",
            bio: "CONFAB test profile"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Profile updated successfully");
    assert.equal(response.body.data.firstName, "Test");
    assert.equal(response.body.data.lastName, "User");
    assert.equal(response.body.data.bio, "CONFAB test profile");
});

test("should reject an invalid username when updating a profile", async () => {
    const response = await request(app)
        .patch("/api/users/me")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            username: "ab"
        });

    assert.equal(response.status, 400);
});

test("should reject a bio exceeding 300 characters", async () => {
    const response = await request(app)
        .patch("/api/users/me")
        .set("Authorization", `Bearer ${firstToken}`)
        .send({
            bio: "a".repeat(301)
        });

    assert.equal(response.status, 400);
});
test("should search for users by username", async () => {
    const response = await request(app)
        .get("/api/users/search")
        .query({
            search: "user_test2"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.ok(Array.isArray(response.body.data));

    assert.ok(
        response.body.data.some(
            user => user.id === secondUserId
        )
    );
});

test("should exclude the logged-in user from search results", async () => {
    const response = await request(app)
        .get("/api/users/search")
        .query({
            search: "user_test1"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);

    assert.equal(
        response.body.data.some(
            user => user.id === firstUserId
        ),
        false
    );
});

test("should reject a search without a search term", async () => {
    const response = await request(app)
        .get("/api/users/search")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});

test("should reject a search term shorter than two characters", async () => {
    const response = await request(app)
        .get("/api/users/search")
        .query({
            search: "a"
        })
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});
test("should retrieve another user's public profile", async () => {
    const response = await request(app)
        .get(`/api/users/${secondUserId}`)
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Public profile retrieved successfully");
    assert.equal(response.body.data.id, secondUserId);
    assert.equal(response.body.data.username, "user_test2");

    assert.equal(
        Object.hasOwn(response.body.data, "password"),
        false
    );

    assert.equal(
        Object.hasOwn(response.body.data, "email"),
        false
    );
});

test("should reject an invalid public profile ID", async () => {
    const response = await request(app)
        .get("/api/users/not-a-valid-uuid")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 400);
});

test("should return 404 for a nonexistent public profile", async () => {
    const response = await request(app)
        .get("/api/users/00000000-0000-4000-8000-000000000000")
        .set("Authorization", `Bearer ${firstToken}`);

    assert.equal(response.status, 404);
});
test("should reject profile access without authentication", async () => {
    const response = await request(app)
        .get("/api/users/me");

    assert.equal(response.status, 401);
});

test("should reject profile updates without authentication", async () => {
    const response = await request(app)
        .patch("/api/users/me")
        .send({
            firstName: "Test"
        });

    assert.equal(response.status, 401);
});

test("should reject user search without authentication", async () => {
    const response = await request(app)
        .get("/api/users/search")
        .query({
            search: "user"
        });

    assert.equal(response.status, 401);
});

test("should reject public profile access without authentication", async () => {
    const response = await request(app)
        .get(`/api/users/${secondUserId}`)


    assert.equal(response.status, 401);
});

test("should reject username availability checks without authentication", async () => {
    const response = await request(app)
        .get("/api/users/check-username")
        .query({
            username: "available_user"
        });

    assert.equal(response.status, 401);
});

test("should reject email availability checks without authentication", async () => {
    const response = await request(app)
        .get("/api/users/check-email")
        .query({
            email: "available@example.com"
        });

    assert.equal(response.status, 401);
});