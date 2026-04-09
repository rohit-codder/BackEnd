import jwt from "jsonwebtoken";

export const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },   // 🔥 KEY NAME MUST BE "id"
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};
