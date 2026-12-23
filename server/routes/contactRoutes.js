const express = require("express");
const router = express.Router();

const Contact = require("../models/Contact");
const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

// Customer - Send Contact Message
router.post("/", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (
      ![name, email, subject, message].every(
        (value) => typeof value === "string" && value.trim()
      )
    ) {
      return res.status(400).json({
        message: "Please fill in all fields.",
      });
    }

    await Contact.create({
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    res.status(201).json({
      message: "Your message has been sent successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to send message. Please try again.",
    });
  }
});

// Admin - Get All Contact Messages
router.get("/", protect, admin, async (req, res) => {
  try {
    const messages = await Contact.find().sort({
      createdAt: -1,
    });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch contact messages.",
    });
  }
});

// Admin - Delete Contact Message
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        message: "Contact message not found.",
      });
    }

    res.status(200).json({
      message: "Contact message deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to delete contact message.",
    });
  }
});

module.exports = router;