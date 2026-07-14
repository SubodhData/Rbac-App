import { NextFunction, Request, Response } from "express";
import { verify } from "node:crypto";
import { verifyAccessToken } from "../lib/token";
import { User } from "../models/user.model";


async function requireAuth(req: Request, res:Response, next: NextFunction){
    const authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer")){
        return res.status(401).json(
            {
                message : 'you are not auth user ! you are not accessible'

            })
    }

    const token = authHeader.split(" ")[1]

    try {

        const payload = verifyAccessToken(token);
        const user = await User.findById(payload.sub);

        if(!user){
            return res.status(401).json(
            {
                message : 'User is not found ! you are not accessible'

            })
        }

        if(user.tokenVersion !== payload.tokenVersion){
            return res.status(401).json(
            {
                message : 'token Invalid'

            })
        }
        const authReq = req as any;

        authReq.user = {
            id: user.id,
            email: user.email,
            name: user.name,
            role : user.role,
            isEmailVerified: user.isEmailVarified
        }

        next();
    } catch (error) {
        res.status(401).json({ message: " invalid token"})
    }


}
export default requireAuth;
