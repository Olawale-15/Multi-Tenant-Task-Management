import jwt from "jsonwebtoken";

const authorizeRole = (roles = []) => {
  if (typeof roles === "string") {
    roles = [roles];
  }

  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      if (!roles.includes(decoded.role)) {
        return res
          .status(403)
          .json({ message: "Access denied: Unauthorized role" });
      }
      next();
    } catch (error) {
      console.error(error.message);
      return res.status(401).json({ message: "Invalid token" });
    }
  };
};

export default authorizeRole;
