import express from "express";
import {
  addDoctor,
  allDoctors,
  loginAdmin,
  appointmentCancel,
  appointmentAdmin,
  adminDashbord,
} from "../controllers/adminController.js";
import upload from "../middlewares/multer.js";
import authAdmin from "../middlewares/authAdmin.js";
import { changeAvailblity } from "../controllers/doctorController.js";

const adminRouter = express.Router();

adminRouter.post("/add-doctor", authAdmin, upload.single("image"), addDoctor);
adminRouter.post("/login", loginAdmin);
adminRouter.post("/all-doctors", authAdmin, allDoctors);
adminRouter.post("/change-availbility", authAdmin, changeAvailblity);
adminRouter.get("/appointments", authAdmin, appointmentAdmin); //api to get all appointments list (only for admin);
adminRouter.post("/cancel-appointment", authAdmin, appointmentCancel);
adminRouter.get("/dashbord", authAdmin, adminDashbord);

export default adminRouter;
