import { Router } from "express";
import { listPublicFaqs } from "../controllers/faq.controller";

const router = Router();
router.get("/", listPublicFaqs);

export default router;
