// routes/favourites.js
import express from "express";
import db from "../db.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// ✅ Add to favourites
router.post("/add", async (req, res) => {
  try {
    const { itemId } = req.body;
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userid;

    const [exists] = await db.query(
      "SELECT * FROM favourites WHERE userid = ? AND itemid = ?",
      [userId, itemId]
    );
    if (exists.length > 0) {
      return res.status(200).json({ message: "Already added" });
    }

    await db.query("INSERT INTO favourites (userid, itemid) VALUES (?, ?)", [
      userId,
      itemId,
    ]);

    res.status(200).json({ message: "Added to favourites" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Get user's favourites
router.get("/list", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userid;

    const [rows] = await db.query(
      `SELECT i.* FROM items i 
       JOIN favourites f ON i.id = f.itemid
       WHERE f.userid = ?`,
      [userId]
    );

    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
