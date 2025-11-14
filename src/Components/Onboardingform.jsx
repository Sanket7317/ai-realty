// frontend/src/Components/Onboardingform.jsx
import React, { useState } from "react";
import axios from "axios";
import MapPicker from "./MapPicker";
// Load API URL from .env
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const initialState = {
  fullName: "",
  mobile: "",
  email: "",
  city: "",
  propertyType: "",
  budget: "",
  message: "",
  location: { lat: null, lng: null }, // NEW
};

export default function OnboardingForm() {
  const [formData, setFormData] = useState(initialState);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(""); // Clear errors when user types
  };

  const validate = () => {
    const phoneRegex = /^[6-9]\d{9}$/;
    const emailRegex = /^[\w.-]+@[\w.-]+\.\w{2,}$/;

    if (!formData.fullName.trim()) {
      setError("Full Name is required.");
      return false;
    }
    if (!phoneRegex.test(formData.mobile)) {
      setError("Invalid Mobile Number. Must be 10 digits starting with 6–9.");
      return false;
    }
    if (!emailRegex.test(formData.email)) {
      setError("Invalid Email Address.");
      return false;
    }
    if (!formData.city.trim()) {
      setError("City of Interest is required.");
      return false;
    }
    if (!formData.propertyType.trim()) {
      setError("Please select a Property Type.");
      return false;
    }
    if (!formData.budget.trim()) {
      setError("Budget Range is required.");
      return false;
    }
    if (!formData.message.trim()) {
      setError("Message/Comments cannot be empty.");
      return false;
    }
    // require location
    if (
      !formData.location ||
      !formData.location.lat ||
      !formData.location.lng
    ) {
      setError("Please select a preferred location on the map.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validate()) return;

    try {
      const res = await axios.post(`${API_URL}/api/submit`, formData);
      if (res.status === 200) {
        setSuccess("Thank you! Your details have been submitted.");
        setFormData(initialState);
        setShowModal(true); // show thank you modal
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Please try again later.");
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="bg-white/5 border border-violet-400 backdrop-blur-md rounded-2xl p-8 w-full max-w-2xl mx-auto shadow-lg text-white"
      >
        <h2 className="text-3xl font-bold text-center mb-2">
          Customer Onboarding
        </h2>
        <p className="text-center text-sm text-violet-200 mb-8">
          Fill out the form to get started
        </p>

        {error && <p className="text-red-400 text-center mb-4">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { label: "Full Name", name: "fullName", icon: "👤" },
            { label: "Mobile Number", name: "mobile", icon: "📱" },
            { label: "Email Address", name: "email", icon: "✉" },
            { label: "City of Interest", name: "city", icon: "🏙" },
            { label: "Budget Range", name: "budget", icon: "💰" },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm mb-1 text-violet-200">
                {field.label}
              </label>
              <div className="relative">
                <input
                  type="text"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className="w-full bg-transparent border-b border-violet-400 focus:outline-none focus:ring-0 px-6 py-2 placeholder-violet-400"
                  placeholder={field.label}
                  required
                />
                <span className="absolute left-0 top-2 text-violet-300 text-sm">
                  {field.icon}
                </span>
              </div>
            </div>
          ))}

          <div className="md:col-span-2">
            <label className="block text-sm mb-1 text-violet-200">
              Type of Property
            </label>
            <select
              name="propertyType"
              value={formData.propertyType}
              onChange={handleChange}
              className="w-full bg-transparent border-b border-violet-400 text-white px-2 py-2 focus:outline-none focus:ring-0"
              required
            >
              <option value="">Select</option>
              <option>Apartment</option>
              <option>Plot</option>
              <option>Commercial</option>
              <option>Villa</option>
              <option>Farmhouse</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm mb-1 text-violet-200">
              Message / Comments
            </label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Your message"
              className="w-full bg-transparent border-b border-violet-400 text-white px-2 py-2 h-24 resize-none focus:outline-none focus:ring-0"
              required
            />
          </div>
        </div>

        <div className="md:col-span-2 mt-6">
          <label className="block text-sm mb-1 text-violet-200">
            Preferred Location (Click on map)
          </label>
          <MapPicker
            onLocationSelect={(loc) =>
              setFormData((prev) => ({ ...prev, location: loc }))
            }
          />
          {formData.location.lat && (
            <p className="text-violet-300 text-xs mt-2">
              Selected: {formData.location.lat.toFixed(4)},{" "}
              {formData.location.lng.toFixed(4)}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="mt-8 w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3 rounded-lg transition-all duration-200"
        >
          Submit
        </button>

        {success && (
          <p className="text-green-400 text-center mt-4">{success}</p>
        )}
      </form>

      {/* Thank You Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50">
          <div className="bg-white text-black rounded-2xl p-8 shadow-lg max-w-md w-full text-center">
            <h3 className="text-2xl font-bold mb-4">🎉 Thank You!</h3>
            <p>Your details have been successfully submitted.</p>
            <button
              onClick={() => setShowModal(false)}
              className="mt-6 px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
