// =======================
// AI REALTY - FINAL BACKEND
// SAFE, STABLE, ERROR-FREE
// =======================

const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const nodemailer = require("nodemailer");

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// ==========================================
// 📌 MONGO CONNECTION
// ==========================================
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// ==========================================
// 📌 SCHEMA
// ==========================================
const OnboardingSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true },
  city: { type: String, required: true },
  propertyType: { type: String, required: true },
  budget: { type: String, required: true },
  message: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  createdAt: { type: Date, default: Date.now },
});

const Onboarding = mongoose.model("Onboarding", OnboardingSchema);

// ==========================================
// 📌 EMAIL TRANSPORTER (SAFE MODE)
// ==========================================
let transporter = null;

if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // MUST BE APP PASSWORD
    },
  });

  transporter.verify((error) => {
    if (error) {
      console.log("⚠ Email login failed — Email will be skipped.");
      transporter = null;
    } else {
      console.log("📨 Email service active.");
    }
  });
} else {
  console.log("⚠ Email config missing — Email disabled.");
}

// ==========================================
// 📌 ROUTE: SUBMIT FORM (SAFE MODE)
// ==========================================
app.post("/api/submit", async (req, res) => {
  try {
    // Validate location
    if (
      !req.body.location ||
      !req.body.location.lat ||
      !req.body.location.lng
    ) {
      return res.status(400).json({ error: "Location is required" });
    }

    // Save to database
    const form = new Onboarding(req.body);
    await form.save();
    console.log("📌 New submission saved:", form._id);

    // Try sending email ONLY if transporter is active
    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"AI Realty" <${process.env.EMAIL_USER}>`,
          to: form.email,
          subject: "Thank you for registering with AI Realty 🚀",
          text: `Hello ${form.fullName},\n\nThank you for your interest in AI Realty!\nWe will contact you soon regarding properties in ${form.city}.`,
        });
        console.log("📨 Email sent successfully");
      } catch (emailErr) {
        console.log("⚠ Email failed:", emailErr.message);
      }
    } else {
      console.log("📨 Email skipped (Disabled Mode)");
    }

    return res
      .status(200)
      .json({ message: "Form submitted successfully", id: form._id });
  } catch (err) {
    console.error("❌ Submit Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

// ==========================================
// 📌 ROUTE: ANALYTICS
// ==========================================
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
    console.error("❌ Analytics Error:", err);
    res.status(500).json({ error: "Analytics error" });
  }
});

// ==========================================
// 📌 ROUTE: ALL SUBMISSIONS
// ==========================================
app.get("/api/submissions", async (req, res) => {
  try {
    const submissions = await Onboarding.find(
      {},
      { fullName: 1, city: 1, location: 1, createdAt: 1 }
    );
    res.json(submissions);
  } catch (err) {
    console.error("❌ Fetch Error:", err);
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});

// ==========================================
// 📌 SERVER START
// ==========================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
