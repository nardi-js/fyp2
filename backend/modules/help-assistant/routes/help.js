import express from "express";
import { authenticate } from "../../user-personalization/middleware/auth.js";
import { chatHelpAssistant } from "../controllers/helpController.js";

const router = express.Router();

router.post("/chat", authenticate, chatHelpAssistant);

export default router;
