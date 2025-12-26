import request from "supertest";
import express from "express";
import { connectDB, closeDB } from "../db.js";
import User from "../models/User.js";
import usersRouter from "../routes/users.js";

// Create a test app
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/users", usersRouter);

describe("Users API", () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await closeDB();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe("POST /api/users", () => {
    it("should create a new user", async () => {
      const userData = {
        name: "John Doe",
      };

      const response = await request(app)
        .post("/api/users")
        .send(userData)
        .expect(201);

      expect(response.body.name).toBe(userData.name);
      expect(response.body._id).toBeDefined();
    });
  });

  describe("GET /api/users", () => {
    it("should get all users", async () => {
      await User.create({ name: "User 1" });
      await User.create({ name: "User 2" });

      const response = await request(app)
        .get("/api/users")
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].name).toBe("User 1");
      expect(response.body[1].name).toBe("User 2");
    });

    it("should return empty array when no users exist", async () => {
      const response = await request(app)
        .get("/api/users")
        .expect(200);

      expect(response.body).toHaveLength(0);
    });
  });

  describe("GET /api/users/:id", () => {
    it("should get user by ID", async () => {
      const user = await User.create({ name: "Test User" });

      const response = await request(app)
        .get(`/api/users/${user._id}`)
        .expect(200);

      expect(response.body.name).toBe("Test User");
      expect(response.body._id).toBe(user._id.toString());
    });

    it("should return 404 for invalid ID", async () => {
      const fakeId = "507f1f77bcf86cd799439011";
      const response = await request(app)
        .get(`/api/users/${fakeId}`)
        .expect(404);

      expect(response.body.error).toBe("User not found");
    });
  });
});

