import Note from "../models/Note.model.js";

export const createNote = async (req, res) => {
  try {
    const { title, subject, description } = req.body;
    console.log("USER:", req.user);


    if (!title || !subject) {
      return res.status(400).json({
        message: "Title and subject are required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "PDF file is required",
      });
    }

    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    const note = await Note.create({
      title: title.trim(),
      subject: subject.trim(),
      description: description || "",
      fileUrl,                 // 🔥 THIS WAS THE MISSING PIECE
      uploadedBy: req.user.id,
    });

    res.status(201).json({
      message: "Note uploaded successfully",
      note,
    });
  } catch (error) {
    console.error("CREATE NOTE ERROR:", error.message);

    res.status(400).json({
      message: error.message || "Failed to upload note",
    });
  }
};
