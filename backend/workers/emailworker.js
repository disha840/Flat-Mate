

require("dotenv").config();

const { Worker } = require("bullmq");
const { connection } = require("../utils/redis");
const sendEmail = require("../utils/mail");

const emailWorker = new Worker(
  "email-queue",
  async (job) => {
    const { to, subject, html } = job.data;

    console.log("Sending invitation email to:", to);

    const response = await sendEmail(to, subject, html);

    console.log("Email sent:", response.id);

    return response;
  },
  { connection }
);

emailWorker.on("completed", (job) => {
  console.log(`Email job ${job.id} completed`);
});

emailWorker.on("failed", (job, error) => {
  console.log(`Email job ${job?.id} failed:`, error.message);
});

console.log("Email Worker is running...");