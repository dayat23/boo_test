import request from "supertest";
import express from "express";
import { connectDB, closeDB } from "../db.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import commentsRouter from "../routes/comments.js";

// Create a test app
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/comments", commentsRouter);

describe("Comments API", () => {
  let testUser;

  beforeAll(async () => {
    await connectDB();
    testUser = await User.create({ name: "Test User" });
  });

  afterAll(async () => {
    await closeDB();
  });

  beforeEach(async () => {
    await Comment.deleteMany({});
  });

  describe("POST /api/comments", () => {
    it("should create a new comment", async () => {
      const commentData = {
        content: "This is a test comment",
        author: testUser._id.toString(),
      };

      const response = await request(app)
        .post("/api/comments")
        .send(commentData)
        .expect(201);

      expect(response.body.content).toBe(commentData.content);
      expect(response.body.author.name).toBe(testUser.name);
      expect(response.body._id).toBeDefined();
    });

    it("should return 400 for invalid data", async () => {
      const response = await request(app)
        .post("/api/comments")
        .send({})
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });

  describe("GET /api/comments", () => {
    it("should get all comments sorted by newest first (default)", async () => {
      const comment1 = await Comment.create({
        content: "First comment",
        author: testUser._id,
      });
      await new Promise((resolve) => setTimeout(resolve, 10)); // Small delay
      const comment2 = await Comment.create({
        content: "Second comment",
        author: testUser._id,
      });

      const response = await request(app)
        .get("/api/comments")
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].content).toBe("Second comment");
      expect(response.body[1].content).toBe("First comment");
    });

    it("should sort comments by likes when sort=likes", async () => {
      const user2 = await User.create({ name: "User 2" });
      
      const comment1 = await Comment.create({
        content: "Comment with 2 likes",
        author: testUser._id,
        likes: [testUser._id, user2._id],
      });
      const comment2 = await Comment.create({
        content: "Comment with 1 like",
        author: testUser._id,
        likes: [testUser._id],
      });
      const comment3 = await Comment.create({
        content: "Comment with no likes",
        author: testUser._id,
      });

      const response = await request(app)
        .get("/api/comments?sort=likes")
        .expect(200);

      expect(response.body.length).toBe(3);
      // Check that comments with more likes come first
      expect(response.body[0].likes.length).toBe(2);
      expect(response.body[1].likes.length).toBe(1);
      expect(response.body[2].likes.length).toBe(0);
    });

    it("should sort comments by oldest when sort=oldest", async () => {
      const comment1 = await Comment.create({
        content: "First comment",
        author: testUser._id,
      });
      await new Promise((resolve) => setTimeout(resolve, 10));
      const comment2 = await Comment.create({
        content: "Second comment",
        author: testUser._id,
      });

      const response = await request(app)
        .get("/api/comments?sort=oldest")
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].content).toBe("First comment");
      expect(response.body[1].content).toBe("Second comment");
    });
  });

  describe("GET /api/comments/:id", () => {
    it("should get a single comment by ID", async () => {
      const comment = await Comment.create({
        content: "Test comment",
        author: testUser._id,
      });

      const response = await request(app)
        .get(`/api/comments/${comment._id}`)
        .expect(200);

      expect(response.body.content).toBe("Test comment");
      expect(response.body.author.name).toBe(testUser.name);
    });

    it("should return 404 for invalid comment ID", async () => {
      const fakeId = "507f1f77bcf86cd799439011";
      const response = await request(app)
        .get(`/api/comments/${fakeId}`)
        .expect(404);
    });
  });

  describe("POST /api/comments/:id/like", () => {
    it("should like a comment", async () => {
      const comment = await Comment.create({
        content: "Test comment",
        author: testUser._id,
      });

      const response = await request(app)
        .post(`/api/comments/${comment._id}/like`)
        .send({ userId: testUser._id.toString() })
        .expect(200);

      expect(response.body.likes.length).toBe(1);
      expect(response.body.likes[0].toString()).toBe(testUser._id.toString());
    });

    it("should unlike a comment if already liked", async () => {
      const comment = await Comment.create({
        content: "Test comment",
        author: testUser._id,
        likes: [testUser._id],
      });

      const response = await request(app)
        .post(`/api/comments/${comment._id}/like`)
        .send({ userId: testUser._id.toString() })
        .expect(200);

      expect(response.body.likes.length).toBe(0);
    });

    it("should return 400 if userId is missing", async () => {
      const comment = await Comment.create({
        content: "Test comment",
        author: testUser._id,
      });

      const response = await request(app)
        .post(`/api/comments/${comment._id}/like`)
        .send({})
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it("should return 404 for invalid comment ID", async () => {
      const fakeId = "507f1f77bcf86cd799439011";
      const response = await request(app)
        .post(`/api/comments/${fakeId}/like`)
        .send({ userId: testUser._id.toString() })
        .expect(404);
    });
  });
});

