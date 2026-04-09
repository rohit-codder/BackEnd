import mongoose from "mongoose";

const adminLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    targetId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    targetType: {
      type: String, // "note" | "user"
    },
  },
  { timestamps: true }
);

export default mongoose.model("AdminLog", adminLogSchema);
