
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// ===============================
// Register User
// ===============================
const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (!fullName.trim()) {
      return res.status(400).json({
        message: "Full name is required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "customer",
    });

    return res.status(201).json({
      message: "Registration successful",
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      message: "Server error during registration",
    });
  }
};

// ===============================
// Login User
// ===============================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Server error during login",
    });
  }
};

// ===============================
// Forgot Password
// ===============================
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    const successMessage =
      "If an account exists with this email, a password reset link will be sent.";

    // Find account
    const user = await User.findOne({
      email: normalizedEmail,
    });

    console.log(
      "Forgot password - Account found:",
      !!user
    );

    // Do not reveal whether account exists
    if (!user) {
      return res.status(200).json({
        message: successMessage,
      });
    }

    // Check email configuration
    if (
      !process.env.EMAIL_USER ||
      !process.env.EMAIL_PASS ||
      !process.env.CLIENT_URL
    ) {
      throw new Error(
        "Email configuration is missing. Check EMAIL_USER, EMAIL_PASS and CLIENT_URL."
      );
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before storing
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Save token with 15-minute expiry
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          resetPasswordToken: hashedToken,
          resetPasswordExpires: new Date(
            Date.now() + 15 * 60 * 1000
          ),
        },
      }
    );

    const resetUrl =
      `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    // Gmail SMTP configuration
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Verify SMTP connection
    await transporter.verify();

    console.log("Gmail SMTP connection successful!");

    // Send reset email
    const emailResult = await transporter.sendMail({
      from: `"FASHORA Support" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "FASHORA - Reset Your Password",

      html: `
        <div style="
          max-width: 600px;
          margin: auto;
          background: #0b0b0b;
          color: white;
          padding: 35px;
          border-radius: 12px;
          font-family: Arial, sans-serif;
        ">

          <h1 style="color: #d6bd91;">
            FASHORA
          </h1>

          <h2>Reset Your Password</h2>

          <p>
            Hello ${user.fullName},
          </p>

          <p>
            We received a request to reset your
            FASHORA account password.
          </p>

          <p>
            Click the button below to create
            a new password.
          </p>

          <a href="${resetUrl}" style="
            display: inline-block;
            background: #d6bd91;
            color: #0b0b0b;
            padding: 14px 25px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
          ">
            Reset Password
          </a>

          <p style="margin-top: 25px;">
            This link expires in 15 minutes.
          </p>

          <p style="color: #aaaaaa;">
            If you did not request this,
            please ignore this email.
          </p>

          <hr style="border-color: #333333;" />

          <p style="color: #d6bd91;">
            FASHORA Team
          </p>

        </div>
      `,
    });

    console.log(
      "Password reset email sent successfully!",
      emailResult.messageId
    );

    return res.status(200).json({
      message: successMessage,
    });

  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      message: "Unable to process password reset request",
    });
  }
};

// ===============================
// Reset Password
// ===============================
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token) {
      return res.status(400).json({
        message: "Reset token is required",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 6
    ) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const hashedPassword = await bcrypt.hash(password, 12);

    // Update password only if token is valid and not expired
    const user = await User.findOneAndUpdate(
      {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
          $gt: new Date(),
        },
      },
      {
        $set: {
          password: hashedPassword,
        },
        $unset: {
          resetPasswordToken: "",
          resetPasswordExpires: "",
        },
      },
      {
        new: true,
      }
    );

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset link",
      });
    }

    return res.status(200).json({
      message: "Password reset successful. Please login.",
    });

  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message: "Server error during password reset",
    });
  }
};

// ===============================
// Exports
// ===============================
module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
};
