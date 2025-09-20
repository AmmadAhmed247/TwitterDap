import express from "express"
import {ethers} from "ethers"
import TwitterAbi from "../services/ABI.service.json" with { type: "json" };
import dotenv from "dotenv"
dotenv.config();


const Provider=new ethers.JsonRpcProvider(process.env.PROVIDER);
const contract=new ethers.Contract(process.env.CONTRACT_ADDRESS,TwitterAbi,Provider);




export const getAllTweets = async (req, res) => {
  try {
    console.log("Fetching from blockchain");

    const events = await contract.queryFilter("TweetCreated", 0, "latest");

    const tweets = await Promise.all(
      events.map(async (log) => {
        const { tweetCount, author, username, content, likes, timestamp } = log.args;
        const tweet = await contract.getTweet(tweetCount);

        if (tweet.deleted) return null;

        return {
          author,
          tweetCount: tweetCount.toString(),
          username,
          content,
          likes: likes?.toString() || "0",
          timestamp: new Date(Number(timestamp) * 1000).toLocaleString(),
        };
      })
    );

    const filteredTweets = tweets.filter((t) => t !== null);

    console.log(filteredTweets);

    res.json(filteredTweets);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "failed to fetch Tweets", details: error.message });
  }
};



