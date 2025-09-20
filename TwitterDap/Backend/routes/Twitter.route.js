import express from "express"
import { getAllTweets } from "../controllers/Twitter.controller.js"

const router=express.Router()

router.get("/alltweets",getAllTweets)



export default router