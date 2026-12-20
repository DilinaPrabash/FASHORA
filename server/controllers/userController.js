
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// =====================================
// Admin - Get all registered customers
// =====================================
const getAllCustomers = async (req, res) => {
  try {
    const customers = await User.find({ role: "customer" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get all customers error:", error);

    return res.status(500).json({
      message: "Failed to fetch customers.",
    });
  }
};

// =====================================
// Customer - Get My Account
// =====================================
const getMyAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      message: "Account details fetched successfully.",
      user,
    });
  } catch (error) {
    console.error("Get account error:", error);

    return res.status(500).json({
      message: "Failed to fetch account details.",
    });
  }
};

// =====================================
// Customer - Update My Account
// =====================================
const updateMyAccount = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      deliveryAddress,
    } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({
        message: "Full name is required.",
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    // Check whether another account uses this email
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user.id },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "This email is already registered.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    user.fullName = fullName.trim();
    user.email = normalizedEmail;
    user.phone = phone ? phone.trim() : "";

    if (deliveryAddress) {
      user.deliveryAddress = {
        addressLine: deliveryAddress.addressLine || "",
        city: deliveryAddress.city || "",
        postalCode: deliveryAddress.postalCode || "",
        country: deliveryAddress.country || "Sri Lanka",
      };
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      message: "Account updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update account error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This email is already registered.",
      });
    }

    return res.status(500).json({
      message: "Failed to update account.",
    });
  }
};

// =====================================
// Customer - Change Password
// =====================================
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Please provide both current and new passwords.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Current password is incorrect.",
      });
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        message: "New password must be different from current password.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    await user.save();

    return res.status(200).json({
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      message: "Failed to change password.",
    });
  }
};

module.exports = {
  getAllCustomers,
  getMyAccount,
  updateMyAccount,
  changePassword,
};
