import express from "express";
import { signUpController,verifyEmailController, signInController, signOutController, getCurrentUserController, deleteUserController, updateUserController } from "../controllers/authController.ts";
import verifyToken from '../middlewares/jwtMiddleWare.ts'


const router = express.Router();



router.post('/signup', signUpController);
router.post('/verify', verifyEmailController);
router.post('/signin', signInController);
router.post('/signout', signOutController);
router.get('/current', verifyToken, getCurrentUserController);
router.delete('/delete', verifyToken, deleteUserController);
router.put('/update', verifyToken, updateUserController);   

export default router;