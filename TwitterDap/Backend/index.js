import express from "express";
import TwiterRoute from "./routes/Twitter.route.js"
import dotenv from "dotenv"
dotenv.config()
import cors from "cors"
const app =express()


app.use(cors({
    origin:"http://localhost:5173",
    credentials:true,
}))

app.use(express.json())

app.get("/health",(req , res)=>{
    res.send("Working!")
})

app.use("/api",TwiterRoute)


app.listen(3000,()=>{
    console.log("Server is Running");
})