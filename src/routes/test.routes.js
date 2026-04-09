import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/protected", authMiddleware, (req, res) => {
  res.json({
    message: "You are authorized 🎉",
    user: req.user, // { id, role }
  });
});

export default router;
