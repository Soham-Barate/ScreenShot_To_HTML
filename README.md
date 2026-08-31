<div align="center">

<img src="assets/banner.jpg" alt="ScreenShot To HTML Banner" width="100%" />

# ⚡ ScreenShot → HTML

**Convert any screenshot into clean HTML + Tailwind CSS code using AI**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Online-success?style=for-the-badge&logo=vercel&logoColor=white)](https://goddex-123.github.io/ScreenShot_To_HTML/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![OpenRouter](https://img.shields.io/badge/OpenRouter-8B5CF6?style=for-the-badge)](https://openrouter.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

[Live Demo](https://goddex-123.github.io/ScreenShot_To_HTML/) · [Quick Start](#-quick-start) · [How It Works](#-how-it-works) · [Tech Stack](#-tech-stack)

</div>

---

## ✨ What is this?

**ScreenShot → HTML** is an open-source tool that uses AI vision models to convert any UI screenshot, mockup, or design into clean, responsive HTML + Tailwind CSS code.

Simply upload a screenshot, and the AI will:
- 🔍 Analyze the layout, colors, typography, and spacing
- ⚡ Stream clean HTML + Tailwind CSS code in real-time
- 🖥️ Show a live preview of the generated page
- 📋 Let you copy the code with one click

## 🎯 Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI Vision** | Powered by state-of-the-art vision models via OpenRouter |
| ⚡ **Real-Time Streaming** | Watch code generate live via WebSocket |
| 🎨 **Tailwind CSS** | Generates clean, utility-first Tailwind code |
| 🖼️ **Live Preview** | See the result rendered instantly in an iframe |
| 📋 **One-Click Copy** | Copy generated code to clipboard instantly |
| 🔑 **Single API Key** | One OpenRouter key unlocks GPT-4o, Claude, Gemini & more |
| 🆓 **Free Models** | Works with free models — no credit card needed |
| 📱 **Responsive** | Generated code is mobile-friendly |
| 🌙 **Dark Mode UI** | Beautiful glassmorphic dark-mode interface |

## 🚀 Quick Start

### Prerequisites

- **Python 3.10+** installed
- An **OpenRouter API key** — get one free at [openrouter.ai/keys](https://openrouter.ai/keys)

### 1. Clone the repo

```bash
git clone https://github.com/Goddex-123/ScreenShot_To_HTML.git
cd ScreenShot_To_HTML
```

### 2. Set up the backend

```bash
cd backend
cp .env.example .env
# Edit .env and add your OpenRouter API key
pip install -r requirements.txt
python -m uvicorn app:app --reload --port 7001
```

### 3. Open the frontend

Simply open `frontend/index.html` in your browser — no build step needed!

Or use a local server:
```bash
cd frontend
python -m http.server 5500
# Open http://localhost:5500
```

That's it! 🎉

## 🔑 API Key

You need **one** API key from [OpenRouter](https://openrouter.ai/keys):

| Key | Required? | What it unlocks |
|-----|-----------|-----------------|
| `OPENROUTER_API_KEY` | **Yes** | Access to all vision models — GPT-4o, Claude, Gemini, Llama, and free models |

> 💡 **Tip:** OpenRouter offers free models like `google/gemini-2.0-flash-exp:free` — perfect for testing with zero cost!

You can set the key in two ways:
1. **Backend `.env` file** — set it once, always works
2. **Frontend input** — paste it in the UI, stored in your browser's localStorage

## 🎬 Live Demo

The live demo is built right into the landing page! After starting the backend:

1. Open `frontend/index.html`
2. Scroll down to the **Live Demo** section
3. Upload a screenshot
4. Select a model and click **Generate**
5. Watch the code stream in real-time!

## ⚙️ How It Works

```
┌─────────────┐     WebSocket      ┌──────────────┐     HTTP/SSE     ┌──────────────┐
│   Browser    │ ──────────────────▶│  FastAPI      │ ───────────────▶│  OpenRouter   │
│  (Frontend)  │ ◀──────────────── │  Backend      │ ◀─────────────  │  API          │
│              │    Stream chunks   │              │   Stream chunks  │  (AI Models)  │
└─────────────┘                    └──────────────┘                  └──────────────┘
```

1. **Upload** — You drop a screenshot in the browser
2. **Encode** — The image is converted to base64 and sent over WebSocket
3. **Prompt** — The backend wraps it in a carefully crafted prompt for HTML+Tailwind generation
4. **Stream** — OpenRouter streams the AI's response back chunk by chunk
5. **Render** — The frontend displays code in real-time and updates the live preview

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Vanilla HTML, CSS, JavaScript (no build step!) |
| **Backend** | Python, FastAPI, Uvicorn |
| **AI API** | OpenRouter (unified gateway to 200+ models) |
| **Streaming** | WebSocket (real-time code delivery) |
| **Styling** | Custom dark glassmorphic CSS with fluid animations |

## 📁 Project Structure

```
ScreenShot_To_HTML/
├── backend/
│   ├── app.py              # FastAPI server & WebSocket endpoint
│   ├── config.py           # Environment & constants
│   ├── openrouter.py       # OpenRouter streaming client
│   ├── prompts.py          # AI prompt templates
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Example environment config
├── frontend/
│   ├── index.html          # Landing page + live demo app
│   ├── css/style.css       # Dark glassmorphic theme
│   └── js/app.js           # Upload, WebSocket, and UI logic
├── assets/                 # Images and media
├── .gitignore
├── LICENSE
└── README.md
```

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/awesome-feature`)
3. Commit your changes (`git commit -m 'Add awesome feature'`)
4. Push to the branch (`git push origin feature/awesome-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ by [Goddex-123](https://github.com/Goddex-123)**

If you found this useful, give it a ⭐!

</div>
