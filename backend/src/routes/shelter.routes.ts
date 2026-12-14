import { Router } from "express";
import {
  getShelters,
  updateShelterOccupancy,
  getHospitals,
  updateHospitalBeds,
} from "../controllers/shelter.controller";
import { authenticateToken } from "../middleware/auth";
import { requireRole } from "../middleware/rbac";

const router = Router();

router.get("/shelters", getShelters);
router.patch("/shelters/:id/occupancy", authenticateToken, requireRole(["authority", "admin"]), updateShelterOccupancy);

router.get("/hospitals", getHospitals);
router.patch("/hospitals/:id/beds", authenticateToken, requireRole(["authority", "admin"]), updateHospitalBeds);

export default router;
