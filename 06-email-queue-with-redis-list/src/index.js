import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

const REDIS_QUEUE = "queue:email";

app.post('/emails', async (req, res) => {
    const job = {
        "to": req.body.to,
        "subject": req.body.subject || "No Subject",
        "body": req.body.body || "No Body",
        createdAt: new Date().toISOString(),
    };

    await redis.lpush(REDIS_QUEUE, JSON.stringify(job));
    res.json({ queued: true, job });
});

app.get('/emails', async (req, res) => {
    const rawJob = await redis.rpop(REDIS_QUEUE);
    if(!rawJob){
        return res.json({message: "No jobs in the queue"});
    }

    const job = JSON.parse(rawJob);
    return res.json({message: "Email sent", job});
});

app.listen(3000, () => {
    console.log(3000);
})