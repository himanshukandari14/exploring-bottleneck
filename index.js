import express from "express";
import Bottleneck from "bottleneck";

const app = express()
app.use(express.json())

//global limiter

const limiter = new Bottleneck({
    maxConcurrent: 5,
    minTime: 350
});


//fake LLM call
async function fakeAI(prompt) {
    await new Promise((res)=>setTimeout(res,12000));
    return `AI reply for ${prompt}`;
}

app.post("/ai",async(req, res)=>{
    const prompt = req.body?.prompt;

    if (!prompt){
        return res.status(400).json({error:"prompt is required"})
    }

    try{
        const result = await limiter.schedule(()=>fakeAI(prompt));

        res.json({
            ok:true,
            prompt,
            result,
            at: new Date().toISOString(),
        });

    }catch(err){
        res.status(500).json({ error: "something failed" });
    }
})

app.listen(3000,()=>console.log("server running on 3000"))