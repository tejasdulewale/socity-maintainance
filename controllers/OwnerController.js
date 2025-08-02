import Owner from "../models/ownerModel.js";
import Maintenance from "../models/maintainanceModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const ownerRegister = async (req, res) => {
  try {
    const { name, email, password, flatNumber } = req.body;
    const files = req.files;

    if (!name || !email || !password || !flatNumber) {
      return res.status(400).json({ message: "All fields are required." });
    }

    if (!files?.pancard || !files?.aadharCard || !files?.electricBill) {
      return res
        .status(400)
        .json({ message: "All document files are required." });
    }

    const emailExists = await Owner.findOne({ email });
    if (emailExists)
      return res.status(400).json({ message: "Email already registered." });

    const flatExists = await Owner.findOne({ flatNumber });
    if (flatExists)
      return res
        .status(400)
        .json({ message: "Flat number already registered." });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newOwner = new Owner({
      name,
      email,
      password: hashedPassword,
      flatNumber,
      pancard: files.pancard[0].filename,
      aadharCard: files.aadharCard[0].filename,
      electricBill: files.electricBill[0].filename,
    });
    await newOwner.save();
    res.status(201).json({ message: "Owner registered successfully!" });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: "Server error during registration." });
  }
};

export const ownerLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const existingOwner = await Owner.findOne({ email });
    if (!existingOwner) {
      return res.status(404).json({ message: "Owner not found" });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      existingOwner.password
    );
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: existingOwner._id,
        email: existingOwner.email,
        role: existingOwner.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("authToken", token);
    res
      .status(200)
      .json({ message: "Login successful", token, owner: existingOwner });
  } catch (error) {
    res.status(500).json({ message: "Login error", error: error.message });
  }
};

export const ownerDashboard = async (req, res) => {
  const ownerId = req.owner._id;

  const dues = await Maintenance.find({ owner: ownerId })
    .populate("flat", "flatNumber")
    .sort({ issuedDate: -1 });

  res.json({ message: "Welcome to dashboard", maintenanceHistory: dues });
};

export const ownerLogout = async (req, res) => {
  res.clearcookie("authToken");
  res.status(201).json({ message: "you are logged out sucessfully" });
};
