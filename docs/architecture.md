# Crypto Image – Architecture

## Overview

- **Frontend**: SPA (React + TypeScript + Vite). Design system with Tailwind 4, glassmorphism, and cursor-tracking particles on the homepage.
- **State**: React state; localStorage for demo auth and encryption history.
- **Steganography**: Client-side LSB in `src/lib/steganography.ts`; no server required for encode/decode.

## Integration Points

- **Auth**: Currently localStorage; can be replaced with JWT + backend (e.g. FastAPI/Express).
- **Contact form**: Submits in-memory; can POST to backend or email service.
- **Chatbot**: Rules-based; can be replaced with an AI API.

## Future Backend (Optional)

- REST or GraphQL API for users, encryption history, contact messages.
- PostgreSQL + Redis; JWT with refresh tokens.
- File storage (e.g. S3) if encrypted images are stored server-side.
