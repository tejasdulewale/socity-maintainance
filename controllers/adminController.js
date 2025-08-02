import adminModel from "../models/AdminModel.js";
import Flat from "../models/flatModel.js";
import maintainanceModel from "../models/maintainanceModel.js";
import ownerModel from "../models/ownerModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Flat from "../models/flatModel.js";
import ownerModel from "../models/ownerModel.js";

export const adminRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const adminExists = await adminModel.findOne({ email });
    if (adminExists)
      return res
        .status(401)
        .json({ message: "user already exits with this email" });

    const alladmin = await adminModel.find();
    if (alladmin.length > 2)
      return res
        .status(401)
        .json({ message: "only secratory has permission to login" });

    const hashedPassword = await bcrypt.hash(password, 10);
    let adminRegister = await adminModel.create({
      name,
      email,
      password: hashedPassword,
    });
    res.status(201).json({ message: "admin register sucessfully" });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: "Server error during registration." });
  }
};

export const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const exsistingAdmin = await adminModel.findOne({ email });
    if (!exsistingAdmin)
      return res.status(401).json({ message: "invalid credential" });

    const isPasswordCorrect = await bcrypt.compare(
      password,
      exsistingAdmin.password
    );
    if (!isPasswordCorrect)
      return res.status(401).json({ message: "invalid credential" });

    const token = jwt.sign(
      {
        id: exsistingAdmin._id,
        email: exsistingAdmin.email,
        role: exsistingAdmin.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.cookie("authToken", token);
    res
      .status(201)
      .json({ message: "Login successful", token, admin: exsistingAdmin });
  } catch (error) {
    res.status(500).json({ message: "Login error", error: error.message });
  }
};

export const addFlat = async (req, res) => {
  const { flatNumber, block, ownerId } = req.body;

  try {
    const existingFlat = await Flat.findOne({ flatNumber });
    if (existingFlat) {
      return res.status(400).json({ message: "Flat already exists" });
    }

    const flat = await Flat.create({
      flatNumber,
      block,
      owner: ownerId,
    });
    res.status(201).json({ message: "Flat created successfully", flat });
  } catch (error) {
    console.error("Add Flat Error:", error);
    res.status(500).json({ message: "Error adding flat" });
  }
};

export const addMaintenance = async (req, res) => {
  const { flatId, ownerId, amount, month } = req.body;

  try {
    const flatExists = await Flat.findById(flatId);
    if (!flatExists) {
      return res.status(404).json({ message: "Flat not found" });
    }

    const maintenance = await maintainanceModel.create({
      flat: flatId,
      owner: ownerId,
      amount,
      month,
    });

    res
      .status(201)
      .json({ message: "Maintenance added successfully", maintenance });
  } catch (error) {
    console.error("Add Maintenance Error:", error);
    res.status(500).json({ message: "Error adding maintenance" });
  }
};

export const getAllMaintenance = async (req, res) => {
  try {
    const records = await maintainanceModel
      .find()
      .populate("flat", "flatNumber block")
      .populate("owner", "name email");
    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ message: "Error fetching maintenance records" });
  }
};



export const assignOwnerToFlat = async (req, res) => {
  const { flatId } = req.params;
  const { ownerId } = req.body;

  try {
    const flat = await Flat.findById(flatId);
    if (!flat) {
      return res.status(404).json({ message: "Flat Not Fpound" });
    }

    const owner = await ownerModel.findById(ownerId);
    if (!owner) {
      return res.status(404).json({ message: "invalid owner" });
    }

    flat.owner = ownerId;
    await flat.save();

    res.status(200).json({ message: "Owner assign sucessfully", flat });
  } catch (error) {
    console.error("Assign Owner Error:", error);
    res.status(500).json({ message: "ssomething went wrong" });
  }
};

export const adminDasboard = async (req, res) => {
  res.status(201).json({ message: "welcome to admin dashboard " });
};

export const adminLogout = async (req, res) => {
  res.clearCookie("authToken");
  res.status(201).json({ message: "you are logged out sucessfully." });
};
