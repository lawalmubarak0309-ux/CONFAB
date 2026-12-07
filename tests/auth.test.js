import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import {
    setupTestDatabase,
    closeTestDatabase
} from "./testSetup.js";

let app;
let userId;
let registrationToken;
let loginToken;

const registrationData = {
    username: "auth_test",
    email: "auth_test@example.com",
    password: "TestPassword1!"
};

before(async () => {
    app = await setupTestDatabase();

    const response = await request(app)
        .post("/api/auth/register")
        .send(registrationData);

    assert.equal(response.status, 201);

    userId = response.body.data.user.id;
    registrationToken = response.body.data.token;

    assert.ok(userId);
    assert.ok(registrationToken);
});

after(async () => {
    await closeTestDatabase();
});
test("should reject registration with an existing email", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            username: "another_user",
            email: "auth_test@example.com",
            password: "TestPassword2!"
        });

    assert.equal(response.status, 409);
});

test("should reject registration with an existing username", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            username: "auth_test",
            email: "another@example.com",
            password: "TestPassword2!"
        });

    assert.equal(response.status, 409);
});

test("should reject registration with an invalid email", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            username: "invalid_user",
            email: "invalid-email",
            password: "TestPassword1!"
        });

    assert.equal(response.status, 400);
});

test("should reject registration with a weak password", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            username: "weak_user",
            email: "weak@example.com",
            password: "weak"
        });

    assert.equal(response.status, 400);
});

test("should reject registration without a username", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            email: "missing@example.com",
            password: "TestPassword1!"
        });

    assert.equal(response.status, 400);
});
test("should login successfully with correct credentials", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "auth_test@example.com",
            password: "TestPassword1!"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Login successful");
    assert.equal(response.body.data.user.id, userId);
    assert.ok(response.body.data.token);

    loginToken = response.body.data.token;
});

test("should reject login with an incorrect password", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "auth_test@example.com",
            password: "WrongPassword123!"
        });

    assert.equal(response.status, 401);
});

test("should reject login with an unregistered email", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "unknown@example.com",
            password: "TestPassword1!"
        });

    assert.equal(response.status, 401);
});

test("should reject login with an invalid email format", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "invalid-email",
            password: "TestPassword1!"
        });

    assert.equal(response.status, 400);
});
test("should logout successfully", async () => {
    const response = await request(app)
        .post("/api/auth/logout")
        .set("Authorization", `Bearer ${loginToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Logout successful");
    assert.equal(response.body.data.loggedOut, true);
});

test("should reject a revoked session after logout", async () => {
    const response = await request(app)
        .get("/api/users/me")
        .set("Authorization", `Bearer ${loginToken}`);

    assert.equal(response.status, 401);
});

test("should reject logout without authentication", async () => {
    const response = await request(app)
        .post("/api/auth/logout");

    assert.equal(response.status, 401);
});
test("should reject an incorrect current password", async () => {
    const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${registrationToken}`)
        .send({
            currentPassword: "WrongPassword123!",
            newPassword: "NewPassword2!"
        });

    assert.equal(response.status, 401);
});

test("should reject a new password that matches the current password", async () => {
    const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${registrationToken}`)
        .send({
            currentPassword: "TestPassword1!",
            newPassword: "TestPassword1!"
        });

    assert.equal(response.status, 400);
});

test("should change the user's password successfully", async () => {
    const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${registrationToken}`)
        .send({
            currentPassword: "TestPassword1!",
            newPassword: "NewPassword2!"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(
        response.body.message,
        "Password changed successfully"
    );
    assert.equal(response.body.data.passwordChanged, true);
});

test("should revoke the user's previous sessions after password change", async () => {
    const response = await request(app)
        .get("/api/users/me")
        .set("Authorization", `Bearer ${registrationToken}`);

    assert.equal(response.status, 401);
});

test("should reject login with the old password", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "auth_test@example.com",
            password: "TestPassword1!"
        });

    assert.equal(response.status, 401);
});

test("should allow login with the new password", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "auth_test@example.com",
            password: "NewPassword2!"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.user.id, userId);
    assert.ok(response.body.data.token);
});