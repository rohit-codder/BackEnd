import User from "../models/User.model.js";

const blockedMiddleware = async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user || user.isBlocked) {
    return res.status(403).json({
      message: "Your account has been blocked",
    });
  }

  next();
};

export default blockedMiddleware;
