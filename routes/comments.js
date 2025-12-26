import express from "express";
import Comment from "../models/Comment.js";

const router = express.Router();

// Create comment
router.post("/", async (req, res) => {
  try {
    const comment = await Comment.create(req.body);
    await comment.populate("author");
    res.status(201).json(comment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get comments (sortable and filterable)
router.get("/", async (req, res) => {
  try {
    const { sort } = req.query;
    
    let comments = await Comment.find().populate("author");

    // Sort comments
    if (sort === "likes") {
      // Sort by number of likes (descending)
      comments.sort((a, b) => b.likes.length - a.likes.length);
    } else if (sort === "oldest") {
      // Sort by creation date (ascending)
      comments.sort((a, b) => a.createdAt - b.createdAt);
    } else {
      // Default: sort by creation date (descending - newest first)
      comments.sort((a, b) => b.createdAt - a.createdAt);
    }

    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single comment
router.get("/:id", async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)
      .populate("author");
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }
    res.json(comment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Like / Unlike
router.post("/:id/like", async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const userIdObj = typeof userId === 'string' ? userId : userId.toString();
    const index = comment.likes.findIndex(
      likeId => likeId.toString() === userIdObj
    );
    
    if (index === -1) {
      comment.likes.push(userId);
    } else {
      comment.likes.splice(index, 1);
    }

    await comment.save();
    await comment.populate("author");
    res.json(comment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
