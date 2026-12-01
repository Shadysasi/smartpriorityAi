import { Router } from "express";
import { protect, allowRoles } from "../middleware/auth.js";
import {
  createTicket,
  listTickets,
  getTicket,
  updateTicket,
  reanalyzeTicket,
  dashboard,
} from "../controllers/ticketController.js";
const router = Router();
router.use(protect);
router.get("/dashboard", dashboard);
router.route("/").get(listTickets).post(createTicket);
router.get("/:id", getTicket);
router.patch("/:id", updateTicket);
router.post("/:id/reanalyze", allowRoles("admin", "agent"), reanalyzeTicket);
export default router;
