import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

console.log("SMTP Configuration:");
console.log("- Host:", process.env.SMTP_HOST || "smtp.gmail.com");
console.log("- Port:", process.env.SMTP_PORT || "587");
console.log("- Secure:", process.env.SMTP_SECURE === "true");
console.log("- User:", process.env.SMTP_USER);
console.log("- Pass:", process.env.SMTP_PASS ? "****" + process.env.SMTP_PASS.slice(-4) : "NOT SET");
console.log("- From:", process.env.SMTP_FROM);

try {
  const info = await transporter.sendMail({
    from: `"${process.env.SMTP_FROM_NAME || "TourFame.com"}" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: "ainextgo@gmail.com",
    subject: "測試郵件 - TourFame.com",
    text: "這是一封測試郵件，用於驗證郵件發送功能是否正常。",
    html: "<h1>測試郵件</h1><p>這是一封測試郵件，用於驗證郵件發送功能是否正常。</p>",
  });
  
  console.log("\n✅ Email sent successfully!");
  console.log("Message ID:", info.messageId);
  console.log("Response:", info.response);
} catch (error) {
  console.error("\n❌ Failed to send email:");
  console.error("Error:", error.message);
  console.error("Code:", error.code);
  console.error("Full error:", error);
}
