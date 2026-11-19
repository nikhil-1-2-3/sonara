import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

interface TokenPayload {
  userId: string;
  role: string;
  status: string;
  username: string;
}

export const optionalAuthMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, config.JWT_ACCESS_SECRET) as TokenPayload;
      req.headers["x-user-id"] = decoded.userId;
      req.headers["x-user-role"] = decoded.role;
      req.headers["x-user-status"] = decoded.status;
      req.headers["x-user-username"] = decoded.username;
    } catch {
      // Invalid or expired token, proceed as anonymous
    }
  }
  next();
};

