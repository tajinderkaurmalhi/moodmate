const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    console.log("✅ Decoded JWT:", decoded); // debug

    if (!decoded.id || !/^[0-9a-fA-F]{24}$/.test(decoded.id)) {
      return res.status(400).json({ message: "Invalid user ID in token" });
    }

    req.user = decoded; // must have id
    next();
  } catch (err) {
    console.error("❌ JWT verify error:", err);
    return res.status(401).json({ message: "Invalid Token" });
  }
};

module.exports = authMiddleware;
