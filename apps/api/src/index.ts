import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { AppDataSource } from "./data-source";
import { User as UserEntity } from "./entities/User";
import { User, AuthResponse } from "@cbt/shared";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "secret";

app.use(cors());
app.use(express.json());

app.post("/login", async (req, res) => {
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
      { expiresIn: "1d" }
    );

    const response: AuthResponse = { user, token };
    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/register", async (req, res) => {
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
});

AppDataSource.initialize()
  .then(() => {
    console.log("Data Source has been initialized!");
    app.listen(port, () => {
      console.log(`API Server running at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Error during Data Source initialization", err);
  });
