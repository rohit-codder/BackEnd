import Note from "../models/Note.model.js";

export const createNote = async (req, res) => {
  try {
    console.log("USER:", req.user);
    console.log("FILE:", req.file);
    console.log("BODY:", req.body);

    // auth check
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    // file check
    if (!req.file) {
      return res.status(400).json({ message: "PDF file is required" });
    }

    const { title, subject, description } = req.body;

    // required fields check
    if (!title || !subject) {
      return res
        .status(400)
        .json({ message: "Title and subject are required" });
    }

    const fileUrl = `${req.protocol}://${req.get(
      "host",
    )}/uploads/${req.file.filename}`;

    const note = await Note.create({
      title: title.trim(),
      subject: subject.trim(),
      description: description || "",
      fileUrl,
      uploadedBy: req.user.id,
      isPublic: true,
      isDeleted: false,
    });

    return res.status(201).json({
      message: "Note uploaded successfully",
      note,
    });
  } catch (error) {
    console.error("CREATE NOTE ERROR:", error);
    return res.status(500).json({
      message: "Failed to upload note",
    });
  }
};
// GET my notes (Uploader / User)
export const getMyNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      uploadedBy: req.user.id, // 👈 यही line
      isDeleted: false,
    }).sort({ createdAt: -1 });

    res.status(200).json(notes);
  } catch (error) {
    console.error("GET MY NOTES ERROR:", error);
    res.status(500).json({ message: "Failed to fetch my notes" });
  }
};

export const deleteMyNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      uploadedBy: req.user.id,
      isDeleted: false,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    note.isDeleted = true;
    await note.save();

    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Delete failed" });
  }
};

// GET public approved notes
export const getExploreNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      status: "approved",
      isDeleted: false,
      isPublic: true,
    })
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(notes);
  } catch (error) {
    console.error("EXPLORE NOTES ERROR:", error);
    res.status(500).json({ message: "Failed to fetch explore notes" });
  }
};
// import Note from "../models/Note.model.js";

export const searchNotes = async (req, res) => {
  try {
    const { keyword, subject, uploader } = req.query;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 9;
    const skip = (page - 1) * limit;

    const query = {
      isDeleted: false,
      status: "approved",
    };

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { subject: { $regex: keyword, $options: "i" } },
      ];
    }

    if (subject) query.subject = subject;
    if (uploader) query.uploadedBy = uploader;

    const [notes, total] = await Promise.all([
      Note.find(query)
        .populate("uploadedBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Note.countDocuments(query),
    ]);

    return res.status(200).json({
      notes,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("SEARCH+PAGINATION ERROR:", error);
    return res.status(500).json({ message: "Search failed" });
  }
};
