import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

dotenv.config();

connectDB();
const PORT = process.env.PORT ||3000;

const server = http.createServer(app);
const io = new Server(server,{
    cors:{origin:"*"}
})

app.set("io",io);

io.on("connection",(socket)=>{
    console.log("client connected:", socket.id);
    socket.on("disconnect",()=>{
        console.log("client disconnected:", socket.id);
    })
})

server.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
})

