import jwt from "jsonwebtoken";

export const authuser = async (req, res, next) => {
  const token = req.cookies.authToken;

  if (!token) return res.status(401).json({ message: "Access denied" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(501).json({ message: "server not responding", error: error });
  }
};
