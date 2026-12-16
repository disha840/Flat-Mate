
const { emailQueue } = require("./utils/redis");

const testEmail = async () => {
  try {
    await emailQueue.add("send-email", {
      to: "gangwardisha244@gmail.com",
      subject: "FlatMate Background Job Test",
      html: `
        <h2>Hello!</h2>
        <p>Your Redis + BullMQ background email is working.</p>
      `,
    });

    console.log("Email job added successfully!");
  } catch (error) {
    console.log("Error:", error);
  } finally {
    await emailQueue.close();
  }
};

testEmail();