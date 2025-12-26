import request from "supertest";
import express from "express";
import { connectDB, closeDB } from "../db.js";
import Profile from "../models/Profile.js";
import profileRouter from "../routes/profile.js";

// Create a test app
const app = express();
app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/', profileRouter);

describe("Profile API", () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await closeDB();
  });

  beforeEach(async () => {
    await Profile.deleteMany({});
  });

  describe("POST /", () => {
    it("should create a new profile", async () => {
      const profileData = {
        name: "Test User",
        description: "Test description",
        mbti: "ISFJ",
        enneagram: "9w3",
        variant: "sp/so",
        tritype: 725,
        socionics: "SEE",
        sloan: "RCOEN",
        psyche: "FEVL",
        image: "https://soulverse.boo.world/images/1.png",
      };

      const response = await request(app)
        .post("/")
        .send(profileData)
        .expect(201);

      expect(response.body.name).toBe(profileData.name);
      expect(response.body.mbti).toBe(profileData.mbti);
      expect(response.body._id).toBeDefined();
    });

    it("should return 400 for invalid data", async () => {
      const response = await request(app)
        .post("/")
        .send({})
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });

  describe("GET /:id", () => {
    it("should render profile page for valid ID", async () => {
      const profile = await Profile.create({
        name: "Test User",
        description: "Test description",
        mbti: "ISFJ",
        enneagram: "9w3",
        variant: "sp/so",
        tritype: 725,
        socionics: "SEE",
        sloan: "RCOEN",
        psyche: "FEVL",
        image: "https://soulverse.boo.world/images/1.png",
      });

      const response = await request(app)
        .get(`/${profile._id}`)
        .expect(200);

      expect(response.text).toContain(profile.name);
      expect(response.text).toContain(profile.mbti);
    });

    it("should return 404 for invalid ID", async () => {
      const fakeId = "507f1f77bcf86cd799439011";
      const response = await request(app)
        .get(`/${fakeId}`)
        .expect(404);
    });
  });

  describe("GET /", () => {
    it("should render first profile when no ID provided", async () => {
      const profile = await Profile.create({
        name: "First Profile",
        description: "First description",
        mbti: "ISFJ",
        image: "https://soulverse.boo.world/images/1.png",
      });

      const response = await request(app)
        .get("/")
        .expect(200);

      expect(response.text).toContain(profile.name);
    });

    it("should return 404 when no profiles exist", async () => {
      const response = await request(app)
        .get("/")
        .expect(404);
    });
  });
});

