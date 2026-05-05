# KEAM 2026 Score Analyzer & Hub

A privacy-first, client-side utility designed to help students analyze their KEAM 2026 candidate response sheets and instantly calculate their expected scores.

## ✨ Features

- **Privacy First & Open Source**: 100% client-side processing. Your response sheet HTML is never uploaded to any server. The [complete source code](https://gitlab.com/nimd/keam-utils) is public to ensure transparency and trust.
- **Instant Calculation**: Automatically parses your CEE Kerala candidate response and matches it against the official answer keys.
- **Detailed Breakdown**: View total score, correct attempts (+4), incorrect attempts (-1), skipped (0), and cancelled/grace questions.
- **Multiple Input Methods**: Support for pasting raw `view-source` HTML code or directly uploading `.html` / `.txt` files.
- **Share & Export**: Includes a "Share Score" button for clipboard text generation and a "Save PDF" feature that generates a clean, printable report with a dynamic QR code.
- **Mobile Responsive**: Fully responsive UI designed to work flawlessly on both desktop and mobile browsers.

## 🚀 Getting Started

Since this is a static web application (HTML, CSS, Vanilla JS), no complex build process or server backend is required.

1. **Clone the repository:**
   ```bash
   git clone https://gitlab.com/nimd/keam-utils.git
   ```

2. **Run locally:**
   You can simply open `index.html` in your browser, or use a local development server like VS Code's Live Server:
   ```bash
   # If using python
   python3 -m http.server 8000
   ```
   Navigate to `http://localhost:8000`

## 📁 Project Structure

- `index.html` - The main entry point (Exam Hub).
- `style.css` - Global stylesheets.
- `2026/calculator/` - Contains the actual calculator application (`index.html`, `style.css`, `app.js`).
- `2026/calculator/ans/keys.js` - Stores the master answer keys for different exam shifts.

## ⚠️ Disclaimer

This tool is an independent utility created to assist students. It is **in no way affiliated with, endorsed by, or connected to** the Commissioner for Entrance Examinations (CEE) Kerala, the Government of Kerala, or any official examination body. Always refer to the official CEE website for authoritative information.
