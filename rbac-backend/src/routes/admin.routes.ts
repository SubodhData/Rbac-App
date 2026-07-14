import { Request, Response, Router } from "express";
import requireRole from "../middleware/requireUser";
import requireAuth from "../middleware/requireAuth";
import { User } from "../models/user.model";

const router = Router();

router.get('/users', requireAuth, requireRole('admin'), async (_req:Request, res:Response)=>{
    try {
        
        const users = await User.find(
            {},
            {
                email : 1,
                role : 1,
                isEmailVarified: 1,
                crestedAt: 1
            }

        ).sort({createdAt : -1})

        const result = users.map(u=>({
            id: u.id,
            email : u.email,
            role : u.role,
            isEmailVarified: u.isEmailVarified,
            createdAt : u.createdAt
        }))

        return res.json({ users: result})

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "internal server error"
        })
    }
})

export default router;