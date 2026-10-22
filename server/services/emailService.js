import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendVerificationEmail = async (email, verificationLink) => {
  try {
    await transporter.sendMail({
      from: `"JobPortal" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify Your JobPortal Account",
      html: `
        <h2>Welcome to JobPortal!</h2>

        <p>Thank you for creating an account.</p>

        <p>Please click the button below to verify your email address:</p>

        <a
          href="${verificationLink}"
          style="
            display:inline-block;
            padding:10px 20px;
            background:#2563eb;
            color:white;
            text-decoration:none;
            border-radius:5px;
          "
        >
          Verify Email
        </a>

        <p>This verification link will expire after a limited time.</p>

        <p>If you did not create this account, you can safely ignore this email.</p>
      `,
    });

    console.log(`Verification email sent to ${email}`);
  } catch (error) {
    console.error("Email sending error:", error);
    throw new Error("Failed to send verification email");
  }
};