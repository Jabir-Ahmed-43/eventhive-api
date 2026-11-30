import { Router } from "express";
import { userAuthController } from "./auth.controller.ts";

const router = Router();

router.post("/signup", userAuthController.createUser);
router.post("/login", userAuthController.signInUser);

export const authRouter = router;
