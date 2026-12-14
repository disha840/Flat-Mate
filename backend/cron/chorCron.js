
const cron = require("node-cron");
const Chore = require("../models/Chores");

const startChoreCron = () => {
  cron.schedule(
    "*/10 * * * * *",
    async () => {
      try {
        const now = new Date();

        const result = await Chore.updateMany(
          {
            frequency: {
              $in: ["daily", "weekly", "monthly"],
            },
            status: "completed",
            dueDate: { $lte: now },
          },
          {
            $set: {
              status: "pending",
            },
          }
        );

        if (result.modifiedCount > 0) {
          console.log(
            `${result.modifiedCount} chores changed to pending`
          );
        }

      } catch (error) {
        console.error("Chore Cron Error:", error);
      }
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Chore Cron Job Started");
};

module.exports = startChoreCron;
