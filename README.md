# 🤖 AI Chatbot — CodeLlama 7B

A professional dark-themed AI chatbot website powered by Meta's CodeLlama 7B model via Hugging Face, with a Google Colab backend.

## 🚀 Live Demo
👉 [View on GitHub Pages](https://YOUR_USERNAME.github.io/chatbot-project)

---

## 📁 Project Structure

```
chatbot-project/
├── index.html              ← Main website
├── css/
│   └── style.css           ← Dark theme styles
├── js/
│   ├── config.js           ← ⚠️ Put your ngrok URL here
│   └── chat.js             ← Chat logic
├── backend_server.ipynb    ← Google Colab backend
└── README.md
```

---

## ⚙️ Setup Steps

### 1. Clone this repo
```bash
git clone https://github.com/YOUR_USERNAME/chatbot-project.git
```

### 2. Get Hugging Face Token (Free)
- Go to https://huggingface.co/settings/tokens
- Create new token → copy it

### 3. Run Colab Backend
- Open `backend_server.ipynb` in Google Colab
- Set Runtime → T4 GPU
- Paste your HF token
- Run all cells
- Copy the **ngrok URL** shown

### 4. Connect Website to Backend
- Open `js/config.js`
- Replace `YOUR_NGROK_URL_HERE` with your ngrok URL

### 5. Deploy on GitHub Pages
- Push code to GitHub
- Settings → Pages → Source: main branch
- Your site is live! 🎉

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, JavaScript |
| AI Model | CodeLlama 7B Instruct (Meta AI) |
| Model Hosting | Hugging Face |
| Backend | Python Flask + Google Colab |
| Tunnel | ngrok |
| Hosting | GitHub Pages (Free) |

---

## ⚠️ Note
Keep the Colab notebook running while using the chatbot.
Free Colab sessions last ~12 hours.
