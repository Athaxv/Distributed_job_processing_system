import client from "./client";
import { prisma } from "./prisma";

export async function startWorker(){
    while(true){
        const job = await client.brPopLPush("job_queue", "processing_queue", 0);

        if (!job) continue;
        console.log("Worker job: ", job);

        const jobId = job;

        console.log("Processing: ", jobId);

        const fetchJob = await prisma.job.findUnique({
            where:{
                id: jobId
            }
        })

        if (!fetchJob) {
            console.log(`Job ${jobId} not found`);
            continue;
        }

        await prisma.job.update({
            where: {
                id: jobId
            },
            data: {
                status: "PROCESSING"
            }
        })

        await new Promise(resolve =>
            setTimeout(resolve, 5000)
        );

        await prisma.job.update({
            where: {
                id: jobId
            },
            data: {
                status: "COMPLETED"
            }
        })

        console.log(`Job ${jobId} completed`);
    }
}

startWorker().catch((error) => {
    console.error("Worker crashed: ", error)
    process.exit(1)
})