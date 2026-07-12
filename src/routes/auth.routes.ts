import {Router} from 'express';
import { loginHandler, resgisterHandler, verifyEmailHandler ,refreshTokenHandler, logoutHandler, forgetPasswordHandler, resetPasswordHandler } from '../controllers/auth/auth.controller';



const router = Router();

router.post('/register', resgisterHandler);
router.post("/login", loginHandler);
router.get("/verify-email", verifyEmailHandler)
router.post("/refresh", refreshTokenHandler)
router.post("/logout", logoutHandler);
router.post("/forget-password", forgetPasswordHandler);
router.post("/reset-password", resetPasswordHandler);

export default router;
