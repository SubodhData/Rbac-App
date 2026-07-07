import { connectToDB } from "./config/db";
import dotenv from 'dotenv';
import http from 'http';
import app from "./app";

dotenv.config();

async function startServer() {
    await connectToDB();
    const server = http.createServer(app);

    server.listen(process.env.PORT, ()=>{
        console.log(`server is running on ${process.env.PORT}`)
    })
}
startServer().catch(err=>{
    console.error('Error having while start the server', err)
    process.exit(1)
})