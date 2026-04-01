# Crypto Image

A steganography web app that lets you **hide secret messages inside images** using LSB (Least Significant Bit) encoding. Built with React 19, TypeScript, Vite, and Tailwind CSS 4.

## Features

- **Encrypt**: Upload an image, enter a message (and optional password), encode with LSB, download the result.
- **Decrypt**: Upload a steganographic image, enter the password if used, extract the message.
- **Learn**: History of encryption timeline, types of encryption, similar tools.
- **Quiz**: Multiple-choice quiz on encryption and steganography.
- **Q&A**: FAQ with search.
- **Contact**: Contact form and support info.
- **Global chatbot**: In-app assistant (rules-based) on every page.
- **Cursor-tracking particles** on the homepage.
- **Glassmorphism UI** with responsive layout and page transitions.

## Tech Stack

- **Frontend**: React 19, TypeScript 5, Vite 7
- **Styling**: Tailwind CSS 4, custom design system (colors, typography, glass cards)
- **Animations**: Framer Motion, GSAP-ready, CSS keyframes
- **Routing**: React Router 7
- **State**: React state + localStorage for auth/history

## Getting Started

```bash
cd crypto-image
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Backend API (required for signup / login)

The React app calls `VITE_API_URL` (see `.env`). By default in this repo it is set to `http://127.0.0.1:8001`.
You must run the FastAPI server **in a second terminal** while the frontend runs.

```bash
cd crypto-image/backend
pip install -r requirements.txt
copy .env.example .env   # Windows: edit .env if you want MySQL credentials
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8001
```

**Windows:** double‑click `backend/run_server.bat` (same as the command above).

- API docs: [http://127.0.0.1:8001/docs](http://127.0.0.1:8001/docs)
- Ensure MySQL is running and database `crypto_image` exists (see `backend/schema.sql`) if you use MySQL.

### Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/     # Layout, common, home, chatbot
├── pages/          # Home, Encrypt, Decrypt, Login, Signup, Profile, Learn, Quiz, Q&A, Contact
├── lib/            # steganography.ts (LSB encode/decode)
├── styles/         # main.css, animations.css
├── App.tsx
└── main.tsx
```

## Steganography

- **Algorithm**: LSB (2 bits per channel). Capacity depends on image size.
- **Password**: Optional; XORs payload with a derived key. Same password required to decrypt.
- **Formats**: Upload supports PNG, JPG, BMP, WebP. PNG recommended for LSB (lossless).

## Agile & Docs

- **Sprint 0**: Backlog, architecture, design system (see this README and `/docs` if added).
- **Sprint 1–2**: Design system, homepage, auth pages.
- **Sprint 3**: Steganography engine (LSB), Encrypt/Decrypt.
- **Sprint 4**: Educational modules (History, Types, Tools, Quiz, Q&A).
- **Sprint 5**: Contact, global chatbot, page transitions.
- **Sprint 6**: Testing, optimization, PWA (optional).
- **Sprint 7**: Deployment, documentation.

## License

MIT.
