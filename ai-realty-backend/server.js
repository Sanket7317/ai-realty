const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const nodemailer = require("nodemailer");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// Schema
const OnboardingSchema = new mongoose.Schema({
  fullName: String,
  mobile: String,
  email: String,
  city: String,
  propertyType: String,
  budget: String,
  message: String,
  location: {
    lat: Number,
    lng: Number,
  },
  createdAt: { type: Date, default: Date.now },
});

const Onboarding = mongoose.model("Onboarding", OnboardingSchema);

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Route: Submit Form
app.post("/api/submit", async (req, res) => {
  try {
    const form = new Onboarding(req.body);
    await form.save();

    // Send confirmation email
    await transporter.sendMail({
      from: `"AI Realty" <${process.env.EMAIL_USER}>`,
      to: form.email,
      subject: "Thank you for registering with AI Realty 🚀",
      text: `Hello ${form.fullName},\n\nThank you for your interest in AI Realty!\nWe will contact you soon regarding properties in ${form.city}.`,
    });

    res.status(200).json({ message: "Form submitted & email sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Route: Analytics
app.get("/api/stats", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    const todayCount = await Onboarding.countDocuments({
      createdAt: { $gte: today },
    });
    const weekCount = await Onboarding.countDocuments({
      createdAt: { $gte: startOfWeek },
    });
    const totalCount = await Onboarding.countDocuments();

    res.json({ todayCount, weekCount, totalCount });
  } catch (err) {
    res.status(500).json({ error: "Analytics error" });
  }
});

// Route: Get all submissions (for map)
app.get("/api/submissions", async (req, res) => {
  try {
    const submissions = await Onboarding.find(
      {},
      { fullName: 1, city: 1, location: 1, createdAt: 1 }
    );
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
