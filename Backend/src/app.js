import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.route.js"
import queueRoutes from "./routes/queue.router.js";

const app = express();

app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use((req, res, next)=>{
    req.io = app.get("io");
    next();
})

app.use("/api/auth",authRoutes);
app.use("/api/queue",queueRoutes);

export default app;