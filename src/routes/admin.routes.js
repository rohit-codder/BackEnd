import express from "express";
import {
  getAllUsers,
  deleteUser,
  toggleBlockUser,
  getAllNotes,
  getAdminStats,
  adminDeleteNote,
  restoreDeletedNote,
  getDeletedNotes,
  getPendingNotes,
  approveNote,
  rejectNote,
  getAdminLogs,
  getAdminFilteredNotes,
} from "../controllers/admin.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";

const router = express.Router();

// 👥 Get all users
router.get("/users", authMiddleware, roleMiddleware(["admin"]), getAllUsers);

// ❌ Delete user
router.delete(
  "/users/:id",
  authMiddleware,
  roleMiddleware(["admin"]),
  deleteUser,
);

// import { toggleBlockUser } from "../controllers/admin.controller.js";
router.patch(
  "/users/:id/block",
  authMiddleware,
  roleMiddleware(["admin"]),
  toggleBlockUser,
);

// 🔐 Admin only
router.get("/notes", authMiddleware, roleMiddleware(["admin"]), getAllNotes);

router.get("/stats", authMiddleware, roleMiddleware(["admin"]), getAdminStats);
router.get(
  "/notes/deleted",
  authMiddleware,
  roleMiddleware(["admin"]),
  getDeletedNotes,
);

router.delete(
  "/notes/:id",
  authMiddleware,
  roleMiddleware(["admin"]),
  adminDeleteNote,
);

router.patch(
  "/notes/:id/restore",
  authMiddleware,
  roleMiddleware(["admin"]),
  restoreDeletedNote,
);

router.get(
  "/notes/pending",
  authMiddleware,
  roleMiddleware(["admin"]),
  getPendingNotes,
);

router.patch(
  "/notes/:id/approve",
  authMiddleware,
  roleMiddleware(["admin"]),
  approveNote,
);

router.patch(
  "/notes/:id/reject",
  authMiddleware,
  roleMiddleware(["admin"]),
  rejectNote,
);

router.get("/logs", authMiddleware, roleMiddleware(["admin"]), getAdminLogs);

router.get(
  "/notes/filter",
  authMiddleware,
  roleMiddleware(["admin"]),
  getAdminFilteredNotes
);

export default router;
