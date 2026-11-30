import { Router } from "express";
import { userAuthController } from "./auth.controller.ts";

const router = Router();

router.post("/signup", userAuthController.createUser);

export const authRouter = router;