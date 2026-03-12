import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User as UserEntity } from "../entities/User";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

export const authenticate = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);

    // Check if token matches the one in DB for single session
    const userRepo = AppDataSource.getRepository(UserEntity);
    const user = await userRepo.findOneBy({ id: decoded.id });

    if (!user || user.currentToken !== token) {
      return res
        .status(401)
        .json({ message: "Session expired or logged in from another device" });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.error({ error });
    res.status(401).json({ message: "Invalid token" });
  }
};
