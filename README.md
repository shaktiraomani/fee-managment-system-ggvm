# Gyan Ganga Vidhya Mandir - Student Fee Management System

**Developed by:** Aapbiti News by SRM

A comprehensive, serverless Fee Management System built with **React**, **Tailwind CSS**, and **Google Apps Script**. This application is designed to manage student records, fee collections, receipts, and academic sessions efficiently.

![React](https://img.shields.io/badge/React-18-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8) ![Google Apps Script](https://img.shields.io/badge/Backend-Google_Apps_Script-green) ![Gemini AI](https://img.shields.io/badge/AI-Google_Gemini-8e44ad)

## 🌟 Features

### 👨‍💼 Admin Panel
*   **Student Management:** Add, Edit, Delete, and Bulk Import students via CSV.
*   **Fee Structure:** Configure Tuition fees, Annual charges, Practical fees, and Admission fees class-wise.
*   **Transaction Manager:** **NEW!** Edit or Delete past transaction records to correct entry errors.
*   **Promotion:** Bulk promote students to the next session (automatically calculates arrears).
*   **Approvals:** Verify online payment proofs uploaded by students.
*   **Settings:** Manage School Name, Logo, UPI ID, and Passwords.
*   **AI Insights:** Get data analysis and collection potential using Google Gemini.

### 💰 Accountant Panel
*   **Fee Collection:** Collect Tuition, Bus, Annual, Practical, and Admission fees.
*   **Smart Calculations:** Auto-calculation of monthly totals and concessions.
*   **Bus Fee:** **NEW!** Month-wise bus fee calculation support.
*   **Receipts:** **NEW!** Generate and download professional PDF receipts instantly using `jsPDF`.
*   **AI Reminders:** Generate polite fee reminder messages for parents using AI.

### 👨‍🎓 Student/Parent Portal
*   **Login:** Secure login using Student Account Number.
*   **Dashboard:** View Outstanding Balance and Payment History.
*   **Online Payment:** Scan UPI QR Code (customized for the student).
*   **Proof Upload:** Upload screenshots of online payments for Admin verification.
*   **Downloads:** Download receipts for approved transactions.

### 👩‍🏫 Teacher Panel
*   **Read-Only Access:** View student fee status to verify clearance before exams.
*   **Breakdown:** Detailed view of unpaid months and specific charges.

---

## 🛠️ Tech Stack

*   **Frontend:** React.js, Vite
*   **Styling:** Tailwind CSS, Lucide Icons
*   **Backend / Database:** Google Apps Script (Spreadsheets as Database)
*   **AI Integration:** Google Gemini API (`@google/genai`)
*   **PDF Generation:** jsPDF
*   **Deployment:** Single HTML file architecture for Google Apps Script

---

## 🚀 Installation & Setup

### 1. Local Development
To run the project locally (uses `LocalStorage` for data):

```bash
# Clone the repository
git clone https://github.com/your-username/fee-management-system.git

# Install dependencies
npm install

# Set up API Key (Create a .env file)
# VITE_GEMINI_API_KEY=your_key_here

# Run dev server
npm run dev
```

### 2. Deployment to Google Apps Script
This project uses a custom build script to bundle React into a single `index.html` file compatible with Google Apps Script.

1.  **Build the Project:**
    ```bash
    npm run build
    # Then run the bundling script (if configured) or manually merge assets
    node scripts/bundle-gas.js
    ```

2.  **Google Sheets Setup:**
    *   Create a new Google Sheet.
    *   Go to **Extensions > Apps Script**.
    *   Copy the content of `server/Code.js` into `Code.gs`.
    *   Create a file named `index.html` in Apps Script and paste the content of `dist/index.html`.

3.  **Deploy:**
    *   Click **Deploy > New Deployment**.
    *   Select type: **Web App**.
    *   Execute as: **Me**.
    *   Who has access: **Anyone**.
    *   Click **Deploy** and get your URL.

---

## 🔐 Default Credentials

*   **Admin:** `admin` (Password: `admin`)
*   **Accountant:** `accountant` (Password: `123`)
*   **Teacher:** (Password: `123`)

*Note: Passwords can be changed from the Admin Settings panel.*

---

## 📄 License
This project is developed by **Aapbiti News by SRM**. All rights reserved.
