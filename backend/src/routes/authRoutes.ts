import express from "express";
import { signUpController,verifyEmailController } from "../controllers/signUpController.ts";

const router = express.Router();



router.post('/signup', signUpController);
router.post('/verify', verifyEmailController);

export default router;