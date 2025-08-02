import express from "express";
import { authuser } from "../middleware/Authantication.js";
import {
  adminRegister,
  adminLogin,
  adminLogout,
  adminDasboard,
  addFlat,
  addMaintenance,
  getAllMaintenance,
  assignOwnerToFlat,
} from "../controllers/adminController.js";
const router = express.Router();

router.post("/register", adminRegister);
router.post("/login", adminLogin);
router.get("/dashboard", authuser, adminDasboard);
router.post("/addflat", addFlat);
router.post("/addMaintainance", addMaintenance);
router.get("/allMaintainance", getAllMaintenance);
router.put("/flat/:flatId/assignOwner", assignOwnerToFlat);
router.get("/logout", adminLogout);

export default router;
