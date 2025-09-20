import React, { useState } from "react";
import { BaseContract, ethers } from "ethers";
import TwitterAbi from "../services/ABI.service.json";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const Write = () => {
    const CONTRACT_ADDRESS = "0x7E552D5c7332176AC3917E0b19f2284f118796Be";
    const [account, setAccount] = useState(null);
    const [content, setContent] = useState("");
    const [username, setnewUsername] = useState("")
    const [isConnecting, setIsConnecting] = useState(false);
    const withdraw=async () => {
        if(!account){
            alert("Please connect Metamask!")
        }
        try {
            const provider=new ethers.BrowserProvider(window.ethereum)
            const signer=await provider.getSigner()
            const contract=new ethers.Contract(CONTRACT_ADDRESS,TwitterAbi,signer);
            const tx=await contract.withdraw();
            await tx.wait()
            alert("SuccessFully Withdraw");


        } catch (error) {
            alert("No Access!");
            console.error(error.message);
        
        }
    }
    const connectWallet = async () => {
        if (window.ethereum) {
            if (isConnecting) {
                console.log("Connection request already pending. Please wait.");
                return;
            }
            setIsConnecting(true)
            try {
                const account = await window.ethereum.request({
                    method: "eth_requestAccounts",
                });
                setAccount(account[0]);
            } catch (error) {
                console.error("User Reject the connection", error.message);
            } finally {
                setIsConnecting(false);
            }
        } else {
            alert("MetaMask Not Found!");
        }
    };

    const createTweet = async () => {
        if (!account) {
            alert("Please connect Wallet First!");
            return;
        }
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);

            const signer = await provider.getSigner();
            const contract = new ethers.Contract(CONTRACT_ADDRESS, TwitterAbi, signer);

            const tx = await contract.creatingTweet(content, {
                value: ethers.parseEther("0.000001"),
            });
            console.log("Transaction Hash:", tx.hash);
            await tx.wait();
            refetch()
            alert("Tweet created successfully!");
            setContent("");
        } catch (error) {
            console.error("Error while creating tweet", error.message);
        }
    };
    const setUsername = async () => {
        if (!account) {
            alert("Please connect Metamask!")
        }
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(CONTRACT_ADDRESS, TwitterAbi, signer);
            const tx = await contract.setUsername(username);
            await tx.wait()
            alert("Set Username SuccessFully!")
            setnewUsername("")
        } catch (error) {
            console.error("Error in userName!");
        }
    }

    const { data, isLoading, isError,refetch  } = useQuery({
        queryKey: ["TweetsData"],
        queryFn: async () => {
            const res = await axios.get("http://localhost:3000/api/alltweets");
            console.log(res.data);
            return res.data;
        },
    
    });
    const deleteTweet = async (id) => {
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner()
            const contract = new ethers.Contract(CONTRACT_ADDRESS, TwitterAbi, signer);
            const tx = await contract.deleteTweet(id);
            await tx.wait();
            refetch();
        } catch (error) {
            
            console.error("Error While deleting Tweet", error.message);
        }
    }

    return (
        <div className="flex mt-10 flex-col items-center gap-10">
            {!account ? (
                <button
                    onClick={connectWallet}
                    disabled={isConnecting}
                    className="px-4 py-2 rounded-xl bg-blue-500 text-white"
                >
                    {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                </button>
            ) : (
                <span className="font-semibold text-zinc-400">
                    Connected: {account.slice(0, 6)}...{account.slice(-5)}
                </span>
            )}
            <button onClick={()=>withdraw()} className="bg-green-500 font-semibold  rounded-2xl px-2 py-1" >Withdraw</button>
            <div className="">
                <input type="text" placeholder="SetUsername" className="border-2 outline-none rounded-2xl border-zinc-500 p-2" value={username} onChange={(e) => setnewUsername(e.target.value)} />
                <button onClick={setUsername} className="bg-blue-500  p-2  rounded-2xl" >Enter</button>
            </div>


            <div className="flex items-center justify-center flex-row">
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="h-fit w-120 flex outline-none px-4 py-2 bg-zinc-50 rounded-2xl text-zinc-700"
                    placeholder="What's happening!"
                ></textarea>
                <button
                    onClick={createTweet}
                    className="bg-blue-400 rounded-2xl h-fit px-2 py-2"
                >
                    Post
                </button>
            </div>
            {data?.map((items, index) => (
                <div
                    key={index}
                    className="flex bg-zinc-700 font-semibold w-130 rounded-2xl p-2 flex-col"
                >
                    <div className="flex justify-between">
                        <span className="text-xl  border-zinc-500">
                            {items.username}
                        </span>
                        <button className="bg-red-600 px-2 py-1 rounded-2xl" onClick={()=>deleteTweet(items.tweetCount)}>Delete</button>
                    </div>
                   <div className="border-b-2 border-zinc-600 mt-2"></div>

                    <p className="mt-2 text-xl mb-2">{items.content}</p>

                    <span className="mt-1 font-semibold">{items.timestamp}</span>
                </div>
            ))}
        </div>
    );
};

export default Write;
