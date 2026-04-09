import Note from "../models/Note.model.js";
import User from "../models/User.model.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import AdminLog from "../models/AdminLog.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const saveAdminLog = async ({ action, adminId, targetId, targetType }) => {
  try {
    await AdminLog.create({
      action,
      admin: adminId,
      targetId,
      targetType,
    });
  } catch (err) {
    console.error("ADMIN LOG ERROR:", err);
  }
};
/* ===============================
   GET ALL USERS (ADMIN)
================================ */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

/* ===============================
   DELETE USER (ADMIN)
================================ */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.id === id) {
      return res
        .status(400)
        .json({ message: "Admin cannot delete own account" });
    }

    await User.findByIdAndDelete(id);
    await saveAdminLog({
      action: "DELETE_USER",
      adminId: req.user.id,
      targetId: id,
      targetType: "user",
    });

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("DELETE USER ERROR:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

/* ===============================
   BLOCK / UNBLOCK USER
================================ */
export const toggleBlockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.id === id) {
      return res
        .status(400)
        .json({ message: "Admin cannot block own account" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();
     await saveAdminLog({
      action: user.isBlocked ? "BLOCK_USER" : "UNBLOCK_USER",
      adminId: req.user.id,
      targetId: user._id,
      targetType: "user",
    });

    res.json({
      message: user.isBlocked ? "User blocked" : "User unblocked",
      isBlocked: user.isBlocked,
    });
  } catch (error) {
    console.error("BLOCK USER ERROR:", error);
    res.status(500).json({ message: "Failed to update block status" });
  }
};

/* ===============================
   GET ALL ACTIVE NOTES (ADMIN)
================================ */
export const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find({ isDeleted: false })
      .populate("uploadedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (error) {
    console.error("GET NOTES ERROR:", error);
    res.status(500).json({ message: "Failed to fetch notes" });
  }
};

/* ===============================
   ADMIN STATS
================================ */
export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const blockedUsers = await User.countDocuments({ isBlocked: true });
    const uploaders = await User.countDocuments({ role: "uploader" });
    const totalNotes = await Note.countDocuments({ isDeleted: false });

    res.json({
      totalUsers,
      blockedUsers,
      uploaders,
      totalNotes,
    });
  } catch (error) {
    console.error("ADMIN STATS ERROR:", error);
    res.status(500).json({ message: "Failed to fetch stats" });
  }
};

/* ===============================
   DELETE NOTE + FILE (ADMIN)
================================ */
export const adminDeleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note || note.isDeleted) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.fileUrl) {
      const filePath = path.join(
        __dirname,
        "../../uploads",
        path.basename(note.fileUrl)
      );

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    note.isDeleted = true;
    await note.save();
    
    await saveAdminLog({
      action: "DELETE_NOTE",
      adminId: req.user.id,
      targetId: note._id,
      targetType: "note",
    });

    res.json({ message: "Note & file deleted successfully" });
  } catch (error) {
    console.error("DELETE NOTE ERROR:", error);
    res.status(500).json({ message: "Delete failed" });
  }
};

/* ===============================
   RESTORE DELETED NOTE
================================ */
export const restoreDeletedNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (!note.isDeleted) {
      return res.status(400).json({ message: "Note already active" });
    }

    note.isDeleted = false;
    await note.save();

      await saveAdminLog({
      action: "RESTORE_NOTE",
      adminId: req.user.id,
      targetId: note._id,
      targetType: "note",
    });

    res.json({ message: "Note restored successfully" });
  } catch (error) {
    console.error("RESTORE NOTE ERROR:", error);
    res.status(500).json({ message: "Failed to restore note" });
  }
};

/* ===============================
   GET DELETED NOTES (ADMIN)
================================ */
export const getDeletedNotes = async (req, res) => {
  try {
    const notes = await Note.find({ isDeleted: true })
      .populate("uploadedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (error) {
    console.error("GET DELETED NOTES ERROR:", error);
    res.status(500).json({ message: "Failed to fetch deleted notes" });
  }
};
// GET pending notes
export const getPendingNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      status: "pending",
      isDeleted: false,
    })
      .populate("uploadedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (error) {
    console.error("PENDING NOTES ERROR:", error);
    res.status(500).json({ message: "Failed to fetch pending notes" });
  }
};

// APPROVE note
export const approveNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    note.status = "approved";
    await note.save();

     await saveAdminLog({
      action: "APPROVE_NOTE",
      adminId: req.user.id,
      targetId: note._id,
      targetType: "note",
    });
    res.json({ message: "Note approved" });
  } catch (error) {
    console.error("APPROVE NOTE ERROR:", error);
    res.status(500).json({ message: "Approval failed" });
  }
};

// REJECT note
export const rejectNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    note.status = "rejected";
    await note.save();
 await saveAdminLog({
      action: "REJECT_NOTE",
      adminId: req.user.id,
      targetId: note._id,
      targetType: "note",
    });
    res.json({ message: "Note rejected" });
  } catch (error) {
    console.error("REJECT NOTE ERROR:", error);
    res.status(500).json({ message: "Rejection failed" });
  }
  
};

export const getAdminLogs = async (req, res) => {
  try {
    const logs = await AdminLog.find()
      .populate("admin", "name email")
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(logs);
  } catch (err) {
    console.error("GET LOGS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch logs" });
  }
};

export const getAdminFilteredNotes = async (req, res) => {
  try {
    const { keyword, uploader, status } = req.query;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = {
      isDeleted: false,
    };

    // 🔍 keyword search
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { subject: { $regex: keyword, $options: "i" } },
      ];
    }

    // 👤 uploader filter
    if (uploader) {
      query.uploadedBy = uploader;
    }

    // 🟡 status filter
    if (status) {
      query.status = status;
    }

    const [notes, total] = await Promise.all([
      Note.find(query)
        .populate("uploadedBy", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Note.countDocuments(query),
    ]);

    res.json({
      notes,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    console.error("ADMIN FILTER NOTES ERROR:", error);
    res.status(500).json({ message: "Failed to fetch notes" });
  }
};
