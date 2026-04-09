import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { searchNotes } from "../controllers/note.controller.js";
import {
  createNote,
  deleteMyNote,
  getExploreNotes,
  getMyNotes,
} from "../controllers/note.controller.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.post("/", authMiddleware, upload.single("file"), createNote);

router.get("/my", authMiddleware, getMyNotes);
// router.get("/my", authMiddleware, getMyNotes);

router.delete("/:id", authMiddleware, deleteMyNote);

router.get("/explore", getExploreNotes);

router.get("/search", searchNotes);

export default router;

