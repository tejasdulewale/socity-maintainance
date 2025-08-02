import express from "express";
import multer from "multer";
import path from "path";
import {authuser} from '../middleware/Authantication.js'
import fs from "fs";
import {
  ownerRegister,
  ownerLogin,
  ownerDashboard,
  ownerLogout,
} from "../controllers/ownerController.js";

const router = express.Router();

const uploadPath = "./uploads";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedTypes = [".jpg", ".jpeg", ".png", ".pdf"];
    if (!allowedTypes.includes(ext)) {
      return cb(new Error("Only JPG, PNG, and PDF files are allowed"));
    }
    cb(null, true);
  },
});

router.post(
  "/register",
  upload.fields([
    { name: "pancard", maxCount: 1 },
    { name: "aadharCard", maxCount: 1 },
    { name: "electricBill", maxCount: 1 },
  ]),
  ownerRegister
);

router.post("/login", ownerLogin);
router.get("/dashboard", authuser, ownerDashboard);
router.get("/logout", ownerLogout);

export default router;
