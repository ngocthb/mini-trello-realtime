const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

const sendVerificationMail = async (email, code) => {
  await transporter.sendMail({
    from: process.env.MAIL_USER,
    to: email,
    subject: "Your verification code",
    text: `Your verification code is: ${code}`,
  });
};

const sendInviteMail = async (email, boardName, invitedBy, acceptLink) => {
  await transporter.sendMail({
    from: process.env.MAIL_USER,
    to: email,
    subject: `You're invited to join the board: ${boardName}`,
    text: `You have been invited by ${invitedBy} to join the board "${boardName}". Please log in to your account to accept the invitation.
    Accept the invite here: ${acceptLink}
    `,
  });
};

module.exports = { sendVerificationMail, sendInviteMail };
