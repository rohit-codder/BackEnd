import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
destination: (req, file, cb) => {
  cb(null, "src/uploads"); // 👈 folder must exist
},
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files allowed"), false);
  }
};

const upload = multer({ storage, fileFilter });

export default upload;
