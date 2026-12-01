import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

function createAuthToken(userId) {
  const secret = process.env.JWT_SECRET;

  // Fail before writing a user to MongoDB if JWT configuration is missing.
  if (!secret || secret.trim().length < 32) {
    const error = new Error(
      "JWT_SECRET is missing or too short. Set a secret of at least 32 characters in server/.env and restart the backend.",
    );
    error.status = 500;
    throw error;
  }

  return jwt.sign({ id: userId }, secret, { expiresIn: "7d" });
}

export async function register(req, res, next) {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    // Check JWT configuration before creating or saving a database record.
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 32) {
      return res.status(500).json({
        success: false,
        message:
          "Server authentication is not configured. Add a JWT_SECRET of at least 32 characters to server/.env and restart the backend.",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered. Please log in instead.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Do not accept role from public registration input. New accounts are customers.
    // Create the document first to obtain its ObjectId, sign the token, then save.
    // This avoids saving an account if token generation fails.
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: "customer",
    });
    const token = createAuthToken(user._id);
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = createAuthToken(user._id);

    return res.json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}
