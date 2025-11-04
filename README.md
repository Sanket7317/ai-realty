# 🏡 AI Realty – Customer Onboarding Module

This project is built as part of the **AI Realty Intern Assignment**.  
It implements a **customer onboarding form** where users can register their interest in real estate services.  
The form data is stored in **MongoDB**, a confirmation email is sent to the customer, and analytics are provided for admins.

---

## 🚀 Features
- Customer Onboarding Form with required fields:
  - Full Name
  - Mobile Number (validated, 10-digit Indian numbers only)
  - Email Address (validated format)
  - City of Interest
  - Property Type (Apartment, Plot, Commercial, Villa, Farmhouse)
  - Budget Range
  - Message / Comments
  - Location (Google Maps picker)

- Form Validations
- Data stored in **MongoDB**
- Confirmation email using **NodeMailer**
- Analytics Dashboard:
  - Today’s submissions
  - This week’s submissions
  - Total submissions
- Google Maps:
  - User selects preferred location
  - Admin dashboard shows all customer locations on map
- Responsive UI with **React + TailwindCSS**
- Thank You Popup after submission

---

## 🛠 Tech Stack
- **Frontend:** ReactJS, TailwindCSS, Axios, @react-google-maps/api
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (NoSQL)
- **Email Service:** NodeMailer (SMTP/Gmail)
- **Maps Integration:** Google Maps JavaScript API

---

## 📂 Project Structure
