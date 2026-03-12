import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User as UserEntity } from "../entities/User";
import { User, AuthResponse } from "@cbt/shared";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

export class AuthController {
  static async login(req: Request, res: Response) {
    const { username, password } = req.body;

    try {
      const userRepository = AppDataSource.getRepository(UserEntity);
      const dbUser = await userRepository.findOneBy({ username });

      if (!dbUser) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isPasswordValid = await bcrypt.compare(password, dbUser.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const user: User = {
        id: dbUser.id,
        username: dbUser.username,
        role: dbUser.role as "admin" | "user",
      };

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: "1d" },
      );

      // Save token to DB for single session
      dbUser.currentToken = token;
      await userRepository.save(dbUser);

      const response: AuthResponse = { user, token };
      res.json(response);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  static async register(req: Request, res: Response) {
    const { username, password, role } = req.body;

    try {
      const userRepository = AppDataSource.getRepository(UserEntity);
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = userRepository.create({
        username,
        password: hashedPassword,
        role: role || "user",
      });

      await userRepository.save(newUser);
      res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
      console.error(error);
      res.status(400).json({ message: "Error registering user" });
    }
  }

  static async logout(req: any, res: Response) {
    try {
      const userRepository = AppDataSource.getRepository(UserEntity);
      const user = await userRepository.findOneBy({ id: req.user.id });
      if (user) {
        user.currentToken = undefined;
        await userRepository.save(user);
      }
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error during logout" });
    }
  }

  static validate(req: Request, res: Response) {
    res.json({ valid: true });
  }
}
