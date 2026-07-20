import express from "express";
import { prisma } from "./prisma";
import client from "./client";
const app = express();

app.use(express.json());

app.get("/job/:id", async (req, res) => {
    const jobId = req.params.id;

    if (!jobId) {
        res.status(400).json({
            message: "No jobId found"
        })
    }

    const job = await prisma.job.findUnique({
        where: {
            id: jobId
        }
    })

    if (!job){
        return res.status(404).json({
            message: "Job must be processed"
        })
    }

    return res.status(200).json({
        message: "Job found",
        job
    })
})

app.post("/job", async (req, res) => {
    const payload = req.body;

    if (!payload === undefined || Object.keys(payload).length === 0) {
        return res.status(400).json({
            message: "Invalid job structure"
        })
    }

    const job = await prisma.job.create({
        data: {
            payload
        }
    })
    console.log("Job created: ", job)

    await client.lPush("job_queue", job.id);

    return res.json({
        message: "Job pushed to queue",
        job
    })
})

app.listen(3000, () => {
    console.log(`App running on port 3000`)
})