import AdminLog from "../models/AdminLog.model.js";

export const logAdminAction = async ({
  action,
  adminId,
  targetId,
  targetType,
}) => {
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
