import express from "express";
import { signUpController } from "../controllers/signUpController.ts";

const router = express.Router();



router.post('/signup', signUpController);

export default router;