import { Request, Response } from "express";
import { loginSchema, resgisterSchema } from "./auth.schema";
import { error } from "node:console";
import { User } from "../../models/user.model";
import { checkPassword, hashPassword } from "../../lib/hash";
import jwt from 'jsonwebtoken';
import { sendEmail } from "../../lib/email";
import { createAccessToken, createRefreshToken, verifyRefreshToken } from "../../lib/token";
import crypto from 'crypto';
import { OAuth2Client } from "google-auth-library";
import { generateSecret, generateURI, verify } from "otplib";


function getAppUrl(){
    return process.env.APP_URL || `http://localhost:${process.env.PORT}`
}

function getGoogleClient(){
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret= process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;

    if(!clientId || !clientSecret){
        throw new Error('google client id and secret both are missing')
    }

    return new OAuth2Client({
        clientId,
        clientSecret,
        redirectUri
    })
}

export async function resgisterHandler(req: Request, res: Response){
    try {
        const result = resgisterSchema.safeParse(req.body);

        if(!result.success){
            return res.status(400).json({
                message : 'Invalid data!', errors: result.error.flatten()
            })
        }
        const {name, email, password} = result.data

        const normalizedEmail = email.toLowerCase().trim();

        const exitUser = await User.findOne({email: normalizedEmail})

        if(exitUser){
            return res.status(409).json({
                message : "Email is already exit please try with a different email"
            })
        }

        const passwordHash = await hashPassword(password);

        const newlyCreateUser = await User.create({
            email: normalizedEmail,
            passwordHash,
            role : 'user',
            isEmailVarified : false,
            twoFactorEnabled : false
        })


        // email vairification 

        const verifyToken = jwt.sign(
            {
                sub: newlyCreateUser.id
            },
            process.env.JWT_ACCESS_SECRET!,
            {
                expiresIn: 6 * 60 * 60
            }
        )
        const verifyUrl = `${getAppUrl()}/auth/verify-email?token=${verifyToken}`;

        await sendEmail(
            newlyCreateUser.email,
            "Verify your email",
            `
            <p> Please verify your email by clicking this link:</p>
            <p><a href="${verifyUrl}">${verifyUrl}</a></p>
            `
        )
       return res.status(201).json({
        message : 'User resgistered',
        user : {
            id: newlyCreateUser.id,
            email: newlyCreateUser.email,
            role : newlyCreateUser.role,
            isEmailVerified: newlyCreateUser.isEmailVarified
        }
       })

    } catch (error) {
        console.log(" Error in sending mail", error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}

export async function verifyEmailHandler(req: Request, res: Response){
    const token = req.query.token as string | undefined;

    if(!token){
        return res.status(400).json({message: 'verification token is missing'})
    }
    try {
        const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as {
            sub: string;
        }

        const user = await User.findById(payload.sub)

        if(!user){
            return res.status(400).json({message: 'user  is not found'});
        }
        if(user.isEmailVarified){
            return res.json({message: 'email is already verified'})
        }

        user.isEmailVarified = true;
        await user.save();

        return res.json({ message: "Email is now verified"})

    } catch (error) {
        console.log(" Error in sending mail", error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}

export async function loginHandler(req: Request, res: Response){
        try {
            const result = loginSchema.safeParse(req.body);

        if(!result.success){
            return res.status(400).json({
                message : 'Invalid data!', errors: result.error.flatten()
            })
        }
        const {email, password, twoFactorAuth} = result.data;
        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({email: normalizedEmail});
        if(!user){
            return res.status(400).json({message: 'invalid email or paasword'})
        }

        const ok = await checkPassword(password, user.passwordHash);

        if(!ok){
            return res.status(400).json({message: 'invalid  paasword'})
        }
        if(!user.isEmailVarified){
            return res.status(403).json({message: 'Please verify your email before loging....'})
        }
        if(user.twoFactorEnabled){
            if(!twoFactorAuth || typeof twoFactorAuth !== 'string'){
                return res.status(400).json({message: 'two factor code is required'})
            }
            if(!user.twoFactorSecret){
                return res.status(400).json({message: 'two factor misconfigured for this account'})
            }
            // verify the using otplib
            const twoFactorSecret = user.twoFactorSecret;
            const result2fa = await verify({
                secret: twoFactorSecret,
                token: twoFactorAuth,
            });

            if(!result2fa.valid){
                return res.status(400).json({message: 'invalid two factor code'})
            }
        }
        

        const accessToken = createAccessToken(
            user.id,
            user.role,
            user.tokenVersion
        )

        const refreshToken = createRefreshToken(
            user.id,
            user.tokenVersion)
        
        const isProd = process.env.NODE_ENV === "production";
        res.cookie("refreshToken", refreshToken, {
            httpOnly : true,
            secure: isProd,
            sameSite : 'lax',
            maxAge : 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            message : 'login successful done',
            accessToken,
            user : {
                id : user.id,
                email: user.email,
                role: user.role,
                isEmailVerified: user.isEmailVarified,
                twoFactorEnabled: user.twoFactorEnabled
            }
        })

        } catch (error) {
            console.log(" Error in login", error)
        return res.status(500).json({
            message: "internal server error"
        })
        }
}

export async function refreshTokenHandler(req: Request, res: Response){
    try {
        const token = req.cookies?.refreshToken as string | undefined;
        if(!token){
            return res.status(401).json({message : 'Refresh token missing'})
        }
        const payload = verifyRefreshToken(token)

        const user = await User.findById(payload.sub)

        if(!user){
            return res.status(401).json({message : 'User is not found'})
        }
        if(user.tokenVersion !== payload.tokenVersion){
            return res.status(401).json({message : 'Refresh token invalidated'})
        }
        const newAccessToken = createAccessToken(
            user.id,
            user.role,
            user.tokenVersion
        )
        const newRefreshToken = createRefreshToken(user.id, user.tokenVersion)
        const isProd = process.env.NODE_ENV === "production";
        res.cookie("refreshToken", newRefreshToken, {
            httpOnly : true,
            secure: isProd,
            sameSite : 'lax',
            maxAge : 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message : 'Token refreshed',
            accessToken: newAccessToken,
            user : {
                id : user.id,
                email: user.email,
                role: user.role,
                isEmailVerified: user.isEmailVarified,
                twoFactorEnabled: user.twoFactorEnabled
            }
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}


export async function logoutHandler(_req: Request, res: Response){
    res.clearCookie("refreshToken", { path: '/'});

    return res.status(200).json({
        message: "logged out"
    });
}

export async function forgetPasswordHandler(req: Request, res: Response){
    const {email} = req.body as {email?: string};
    
    if(!email){
        return res.status(400).json({message : 'Email is not found'})
    }
    const normalizedEmail = email.toLowerCase().trim();

    try {

        const user = await User.findOne({email : normalizedEmail});

        if(!user){
            return res.json({
                message: 'if any account exit with this email, we send you'
            })
        }

        const rowToken = crypto.randomBytes(32).toString('hex');

        const tokenHash = crypto.createHash('sha256').update(rowToken).digest('hex');

        user.resetPasswordToken = tokenHash;
        user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);

        await user.save();

        const resetUrl = ` ${getAppUrl()}/auth/reset-password?token=${rowToken}`;

        await sendEmail(
            user.email,
            "Reset your Password",
            `
            <p>you requested password reset. Click on the below link to reset the password</p>
            <p><a href="${resetUrl}">${resetUrl}</a></p>
            
            `
        )
        return res.json({
                message: 'if any account exit with this email, we send you'
        });
        
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}

export async function resetPasswordHandler(req: Request, res: Response){
    const {token, password} = req.body as {token?: string; password?: string}

    if(!token){
        return res.status(400).json({message : 'reset token is missing'})
    }

    if(!password || password.length < 6){
        return res.status(400).json({message : 'password must be atleast 6 char long'})
    }

    try {

        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

        const user = await User.findOne({
            resetPasswordToken:tokenHash,
            resetPasswordExpire:{$gt: new Date()}
        })
        if(!user){
            return res.status(400).json({message : 'user not find'})
        }

        const newPasswordHash = await hashPassword(password);
        user.passwordHash = newPasswordHash;

        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        user.tokenVersion = user.tokenVersion + 1;

        await user.save()

        return res.json({
            message : "reset password successfully!"
        });
     } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}

export async function googleAuthStartHandler(_req: Request, res: Response){
    try {
        
        const client = getGoogleClient()

        const url = client.generateAuthUrl({
            access_type: 'offline',
            prompt : 'consent',
            scope : ['openid','email','profile']
        })

        return res.redirect(url)


    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}

export async function googleAuthCallback(req: Request, res: Response){
    const code = req.query.code as string | undefined;

    if(!code){
        return res.status(400).json({
            message : "missing code in callback"
        });
    }
    try {
        const client = getGoogleClient();

        const { tokens } = await client.getToken(code);
        if(!tokens.id_token){
            return res.status(400).json({
            message : "No googles id_token is present"
           });
        }

        // varify id token and read the user info from it
        const ticket = await client.verifyIdToken({
            idToken : tokens.id_token,
            audience : process.env.GOOGLE_CLIENT_ID as string 
        })

        const payload = ticket.getPayload();

        const email = payload?.email;

        const emailVerified = payload?.email_verified;

        if(!email || !emailVerified){
            return res.status(400).json({
            message : "Google email account is not vefied"
           });
        }

        const normalizedEmail = email.toLowerCase().trim();

        let user = await User.findOne({ email: normalizedEmail})

        if(!user){
            const randomPassword = crypto.randomBytes(16).toString('hex');
            const passwordHash = await hashPassword(randomPassword);

            user = await User.create({
                email: normalizedEmail,
                passwordHash,
                role : 'user',
                isEmailVarified: true,
                twoFactorEnabled: false
            })


        }else{
            if(!user.isEmailVarified){
                user.isEmailVarified = true,
                await user.save();
            }
        }

        const accessToken = createAccessToken(
            user.id,
            user.role,
            user.tokenVersion
        )

        const newRefreshToken = createRefreshToken(user.id, user.tokenVersion)

        const isProd = process.env.NODE_ENV === "production";
        res.cookie("refreshToken", newRefreshToken, {
            httpOnly : true,
            secure: isProd,
            sameSite : 'lax',
            maxAge : 7 * 24 * 60 * 60 * 1000
        });
        return res.json({
            message : 'google login successful',
            accessToken,
            user: {
                id : user.id,
                email : user.email,
                role : user.role,
                isEmailVerified : user.isEmailVarified
            }
        })


    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}

export async function twoFASetuphandler(req: Request, res:Response){

    const authReq = req as any;
    const authUser = authReq.user;

    if(!authUser){
        return res.status(401).json({
            message: 'Not authenticated'
        })
    }

    try {
        const user = await User.findById(authUser.id);
        if(!user){
            return res.status(404).json({
            message: 'user not found'
        })
        }
        const secret = generateSecret();
        const issuer = 'NodeAdvancedAuthApp'

        const optAuthUrl = generateURI ({
            issuer,
            label: user.email,
            secret,
        });

        user.twoFactorSecret = secret;
        user.twoFactorEnabled = false;

        await user.save();

        return res.json({
            message: "2fa setup is done",
            optAuthUrl,
            secret

        })
        
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}

export async function twoFAVerifyHandler(req: Request, res:Response){

    const authReq = req as any;
    const authUser = authReq.user;

    if(!authUser){
        return res.status(401).json({
            message: 'Not authenticated'
        })
    }

    const {code} = req.body as {code? : string}
    if(!code){
        return res.status(400).json({
            message: 'two factor code is required'
        })
    }


    try {
        const user = await User.findById(authUser.id);
        if(!user){
            return res.status(404).json({
            message: 'user not found'
        })
        }
        if(!user.twoFactorSecret){
            return res.status(400).json({
            message: 'you donot have 2fa setup yet'
        })
        }

        const inValid = await verify({
            secret: user.twoFactorSecret,
            token: code,
        })

        if(!inValid){
            return res.status(400).json({
            message: 'invalid two factor code'
        })
        }

        user.twoFactorEnabled = true;
        await user.save()

        return res.json({
            message: "2FA enabled successfully",
            twoFactorEnabled: true
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
}