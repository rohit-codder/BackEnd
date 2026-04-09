import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();

router.get("/decode", (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.json({ msg: "no auth" });

  const token = auth.split(" ")[1];
  const decoded = jwt.decode(token);

  res.json(decoded);
});

export default router;
