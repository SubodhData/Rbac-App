import  express  from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRouter from "./routes/auth.routes";
import userRouter from "./routes/user.routes";
import adminRouter from "./routes/admin.routes";


const app = express()

// Allow the React frontend (a different origin/port) to call this API
// and send/receive the httpOnly refreshToken cookie.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim());

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}))

app.use(express.json())

app.use(cookieParser())

app.get('/health', (_req, res)=>{
     res.json({status: 'ok'})
});

app.use('/auth', authRouter);
app.use('/user', userRouter);
app.use('/admin', adminRouter);

export default app;