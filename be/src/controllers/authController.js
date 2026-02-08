const authService = require("../services/authService");
const { sendVerificationMail } = require("../utils/sendMail");

const signup = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email required" });
  if (!/\S+@\S+\.\S+/.test(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }
  const code = await authService.createOrUpdateVerification(email);
  await sendVerificationMail(email, code);
  res.status(201).json({ message: "Verification code sent" });
};

const signin = async (req, res) => {
  const { email, verificationCode } = req.body;
  const token = await authService.verifyCode(email, verificationCode);
  if (!token) {
    return res.status(401).json({ error: "Invalid code" });
  }
  res.status(200).json({ accessToken: token });
};

const githubLogin = (req, res) => {
  const redirectUrl =
    `https://github.com/login/oauth/authorize` +
    `?client_id=${process.env.GITHUB_CLIENT_ID}` +
    `&scope=read:user user:email`;

  res.redirect(redirectUrl);
};

const githubCallback = async (req, res) => {
  const code = req.query.code;
  try {
    const { token } = await authService.githubCallback(code);

    res.redirect(`http://localhost:3000/login-success?token=${token}`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  signup,
  signin,
  githubLogin,
  githubCallback,
};
