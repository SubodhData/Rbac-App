import {Router} from 'express';
import { loginHandler, 
    resgisterHandler, 
    verifyEmailHandler ,
    refreshTokenHandler, 
    logoutHandler, 
    forgetPasswordHandler, 
    resetPasswordHandler, 
    googleAuthStartHandler,
    googleAuthCallback,
    twoFASetuphandler,
    twoFAVerifyHandler
} from '../controllers/auth/auth.controller';
import requireAuth from '../middleware/requireAuth';



const router = Router();

router.post('/register', resgisterHandler);
router.post("/login", loginHandler);
router.get("/verify-email", verifyEmailHandler)
router.post("/refresh", refreshTokenHandler)
router.post("/logout", logoutHandler);
router.post("/forget-password", forgetPasswordHandler);
router.post("/reset-password", resetPasswordHandler);
router.get("/google", googleAuthStartHandler);
router.get("/google/callback", googleAuthCallback)
router.post("/2fa/setup", requireAuth, twoFASetuphandler)
router.post("/2fa/verify", requireAuth, twoFAVerifyHandler)

export default router;
