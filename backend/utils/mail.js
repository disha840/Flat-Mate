

const { google } = require("googleapis");

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

const gmail = google.gmail({
  version: "v1",
  auth: oauth2Client,
});

async function sendEmail(to, subject, html) {
  try {
    const email = [
      `From: ${process.env.GMAIL_USER}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/html; charset=utf-8",
      "",
      html,
    ].join("\r\n");

    const encodedEmail = Buffer.from(email).toString("base64url");

    const response = await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: encodedEmail,
      },
    });

    console.log("Email sent:", response.data.id);
    return response.data;
  } catch (error) {
    console.log("GMAIL API ERROR:", error.response?.data || error.message);
    throw error;
  }
}

module.exports = sendEmail;

// const { google } = require("googleapis");

// const oauth2Client = new google.auth.OAuth2(
//   process.env.GOOGLE_CLIENT_ID,
//   process.env.GOOGLE_CLIENT_SECRET
// );

// oauth2Client.setCredentials({
//   refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
// });

// const gmail = google.gmail({
//   version: "v1",
//   auth: oauth2Client,
// });

// async function sendEmail(to, subject, html) {
//   try {
//     const email = [
//       `From: ${process.env.GMAIL_USER}`,
//       `To: ${to}`,
//       `Subject: ${subject}`,
//       "MIME-Version: 1.0",
//       "Content-Type: text/html; charset=utf-8",
//       "",
//       html,
//     ].join("\r\n");

//     const encodedEmail = Buffer.from(email).toString("base64url");

//     const response = await gmail.users.messages.send({
//       userId: "me",
//       requestBody: {
//         raw: encodedEmail,
//       },
//     });

//     console.log("Email sent:", response.data.id);
//     return response.data;
//   } catch (error) {
//     console.log("GMAIL API ERROR:", error.response?.data || error.message);
//     throw error;
//   }
// }

// module.exports = sendEmail;


// const { Queue } = require("bullmq");

// const connection = {
//   host: "127.0.0.1",
//   port: 6379,
//   maxRetriesPerRequest: null,
// };

// const emailQueue = new Queue("email-queue", {
//   connection,
// });

// emailQueue.on("error", (error) => {
//   console.log("Email Queue Error:", error);
// });

// module.exports = {
//   connection,
//   emailQueue,
// };



// require("dotenv").config();

// const { Worker } = require("bullmq");
// const { connection } = require("../utils/redis");
// const sendEmail = require("../utils/mail");

// const emailWorker = new Worker(
//   "email-queue",
//   async (job) => {
//     const { to, subject, html } = job.data;

//     console.log("Sending invitation email to:", to);

//     const response = await sendEmail(to, subject, html);

//     console.log("Email sent:", response.id);

//     return response;
//   },
//   { connection }
// );

// emailWorker.on("completed", (job) => {
//   console.log(`Email job ${job.id} completed`);
// });

// emailWorker.on("failed", (job, error) => {
//   console.log(`Email job ${job?.id} failed:`, error.message);
// });

// console.log("Email Worker is running...");



// const { emailQueue } = require("./utils/redis");

// const testEmail = async () => {
//   try {
//     await emailQueue.add("send-email", {
//       to: "gangwardisha244@gmail.com",
//       subject: "FlatMate Background Job Test",
//       html: `
//         <h2>Hello!</h2>
//         <p>Your Redis + BullMQ background email is working.</p>
//       `,
//     });

//     console.log("Email job added successfully!");
//   } catch (error) {
//     console.log("Error:", error);
//   } finally {
//     await emailQueue.close();
//   }
// };

// testEmail();