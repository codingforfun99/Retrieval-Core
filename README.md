<div align="center">

# RetrievalCore

**Document intelligence and scalable, source-grounded AI responses**

![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Frontend-3178C6?logo=typescript&logoColor=white)
![RAG](https://img.shields.io/badge/Architecture-RAG-purple)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

</div>

**Portfolio maintainer:** Fatima Ali  
**University:** Middlesex University Dubai  
**Degree:** BSc Artificial Intelligence and Data Science

RetrievalCore is a portfolio adaptation of a Retrieval-Augmented Generation (RAG) application. It allows users to upload documents, ask natural-language questions and receive structured AI-generated answers with source references and confidence scores. The architecture combines semantic retrieval, a vector database, a language model and a conversational workspace.

> **Project status:** The original source code and screenshots remain unchanged, so the interface retains its original branding. The documentation describes the supplied design and configuration examples; deployment and production readiness have not been independently verified.

## Project objective

The project explores how a language model can retrieve relevant information from user-provided documents before generating an answer. This approach can make it easier to find information across files and understand which sources support a response.

## How the system works

1. A user uploads a document through the web interface.
2. The backend extracts text, splits it into overlapping chunks and generates embeddings.
3. The vector database retrieves semantically relevant passages when the user asks a question.
4. The language model generates a response using the retrieved context, in either hybrid or strict mode.
5. The workspace displays the answer, sources, confidence information and conversation history.

---

## Screenshots

### Landing page
![Landing Page — Hero Section](screenshots/1.png)

### Features and retrieval workflow
| Features | How It Works |
|:---:|:---:|
| ![Features](screenshots/2.png) | ![How It Works](screenshots/3.png) |

### Getting started
![CTA Section](screenshots/4.png)

### Conversational workspace
| Document Q&A | General Knowledge |
|:---:|:---:|
| ![Document Chat](screenshots/5.png) | ![RAG Chat](screenshots/6.png) |

---

## Main capabilities

### Retrieval and generation
- **Document processing** — PDF, DOCX, TXT, HTML; image upload and OCR were listed in the original documentation, but the supplied document loader is text-only
- **Text chunking** — Splits documents into sections to improve retrieval
- **Vector similarity search** — Retrieves relevant content using ChromaDB
- **Structured answers** — Markdown-formatted responses with source citations
- **Confidence indicators** — Estimates how strongly retrieved passages support a response

### Workspace functionality
- **Firebase authentication** — User sessions and Google sign-in
- **Session management** — Organises conversations into separate workspaces
- **Pinning** — Marks important messages for quick access
- **Session duplication** — Creates a copy of a conversation
- **Chat export** — Downloads conversation history as Markdown
- **Temporary documents** — Automatically cleans up temporary uploads

### Technical implementation
- **FastAPI backend** — Asynchronous Python API
- **React and TypeScript frontend** — Responsive interface with Framer Motion
- **Type safety** — TypeScript-based frontend
- **REST API** — Documented endpoints for sessions, messages and documents
- **Container deployment** — Docker configuration examples

---

## Local setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- pnpm
- HuggingFace account with Inference API access

### 1. Download and initialise the project

Extract the archive or clone your repository. From its parent directory, open the project folder and initialise the backend and frontend. Adjust the folder name in the command if your clone uses a different name.

```bash
cd RetrievalCore

# Backend setup
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your HF_TOKEN

# Frontend setup
cd ../frontend
pnpm install
cp .env.example .env
# Edit .env and add your Firebase config
```

### 2. Configure service credentials

**HuggingFace Token** (Required):
1. Go to https://huggingface.co/settings/tokens
2. Create a **Fine-grained** token with **"Inference Providers"** permission
3. Add to `backend/.env`: `HF_TOKEN=hf_your_token_here`

**Firebase** (Optional, for auth):
1. Create project at https://console.firebase.google.com
2. Get config from Project Settings → Web App
3. Add to `frontend/.env`

### 3. Start the application

```bash
# Terminal 1 - Backend (port 8000)
cd backend
python app.py

# Terminal 2 - Frontend (port 3000)
cd frontend
pnpm install
pnpm dev
```

Open http://localhost:3000 (or the port printed by Vite). For additional setup, see [Quick start](QUICKSTART.md), [Deployment](DEPLOY.md), [Supabase configuration](backend/SUPABASE_SETUP.md) and [Frontend setup](frontend/FRONTEND_SETUP.md).

---

## Repository structure

```
RetrievalCore/
├── backend/
│   ├── app.py              # FastAPI main application
│   ├── rag_system.py       # Core RAG logic
│   ├── llm_provider.py     # HuggingFace LLM integration
│   ├── config.py           # Configuration
│   ├── vector_store.py     # ChromaDB vector database
│   ├── document_loader.py  # Document processing
│   ├── embeddings_provider.py
│   ├── db.py               # SQLite for metadata
│   ├── auth.py             # Firebase authentication
│   └── requirements.txt
│
├── frontend/
│   ├── client/
│   │   └── src/
│   │       ├── pages/
│   │       │   ├── LandingPage.tsx
│   │       │   ├── FeaturesPage.tsx
│   │       │   ├── AuthPage.tsx
│   │       │   └── WorkspacePage.tsx
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── services/
│   │       └── types/
│   ├── package.json
│   └── vite.config.ts
│
├── NOTICE              # Attribution notice
├── LICENSE             # Apache 2.0
└── README.md           # This file
```

---

## Configuration reference

### Backend settings (`backend/config.py`)

The following configuration example is retained from the original documentation. The actual supplied `backend/config.py` defaults differ: `MAX_TOKENS=1536`, `TEMPERATURE=0.9`, `CHUNK_SIZE=700` and `CHUNK_OVERLAP=150`. The application code has not been modified.

```python
# Model Selection
LLM_MODEL = "Qwen/Qwen3-4B-Instruct-2507"
EMBEDDING_MODEL = "Alibaba-NLP/Qwen3-Embedding-0.6B"

# Generation Parameters
MAX_TOKENS = 2048      # Response length
TEMPERATURE = 0.3      # Lower = more consistent

# RAG Behavior
TOP_K_RESULTS = 4      # Number of chunks to retrieve
CHUNK_SIZE = 1000      # Document chunk size
CHUNK_OVERLAP = 200    # Overlap between chunks

# Storage
VECTOR_DB_DIR = "./data/chroma"
DB_PATH = "./data/rag.db"
```

### Alternative model options (original reference)

| Model | Speed | Quality | Notes |
|-------|-------|---------|-------|
| `Qwen/Qwen2.5-72B-Instruct` | ⭐⭐ | ⭐⭐⭐⭐⭐ | Best quality |
| `Qwen/Qwen2.5-32B-Instruct` | ⭐⭐⭐ | ⭐⭐⭐ | Good balance |
| `mistralai/Mixtral-8x7B-Instruct-v0.1` | ⭐⭐⭐⭐ | ⭐⭐⭐ | Fast |

---

## REST API reference

### Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/sessions` | Create new chat session |
| `GET` | `/sessions` | List user sessions |
| `PATCH` | `/sessions/{id}` | Rename session |
| `DELETE` | `/sessions/{id}` | Delete session |
| `POST` | `/sessions/{id}/clone` | Clone session |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/sessions/{id}/messages` | Get chat history |
| `POST` | `/sessions/{id}/messages` | Send question, get RAG response |
| `PATCH` | `/sessions/{id}/messages/{msg_id}/pin` | Pin/unpin message |
| `GET` | `/sessions/{id}/export` | Export as markdown |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/upload` | Upload document (PDF, DOCX, etc.) |
| `GET` | `/documents` | List uploaded documents |
| `GET` | `/documents/{id}/preview` | Preview document |
| `DELETE` | `/documents/{id}` | Delete document |

### System
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/stats` | System statistics |
| `GET` | `/me` | Current user info |
| `DELETE` | `/clear` | Clear all user data |

---

## Example query response

```json
{
  "question": "What are the HR policies?",
  "response": "# Human Resources Policies\n\nThe company provides...",
  "sources": [
    {"source": "hr_manual.pdf", "chunk": 0, "id": "doc_123"}
  ],
  "num_sources": 1,
  "supported_by_documents": true,
  "confidence": {
    "score": 0.89,
    "label": "high"
  },
  "mode": "hybrid",
  "retrieval_ms": 45,
  "generation_ms": 3200
}
```

**Retrieval modes**:
- `hybrid` (default) — Uses documents if available, falls back to general knowledge
- `strict` — Only answers from uploaded documents

**Confidence levels (original reference)**:
- `high` (>0.75) — Strong document support
- `medium` (0.45-0.75) — Moderate support
- `low` (<0.45) — Weak or no document support

---

## Deployment options

### Docker

These are the Dockerfile examples from the supplied documentation; the archive does not include standalone Dockerfiles.

```dockerfile
# Backend
FROM python:3.11-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ .
CMD ["python", "app.py"]
```

```dockerfile
# Frontend
FROM node:18-alpine
WORKDIR /app
COPY frontend/package.json frontend/pnpm-lock.yaml .
RUN npm install -g pnpm && pnpm install
COPY frontend/ .
RUN pnpm build
CMD ["pnpm", "preview"]
```

### Railway / Render
1. Push to GitHub
2. Connect to your platform
3. Add environment variables (`HF_TOKEN`, Firebase config, etc.)
4. Deploy

---

## Security and credentials

1. **Never commit `.env` files** — Use `.env.example` templates
2. **Rotate API keys** regularly
3. **Use Firebase Authentication** for production
4. **Set appropriate CORS origins** in `backend/.env`
5. **Enable HTTPS** in production
6. **Implement rate limiting** for API endpoints

---

## Troubleshooting reference

| Issue | Solution |
|-------|----------|
| Invalid HF token | Get new token from https://huggingface.co/settings/tokens with "Inference API" permission |
| Model not found | Check model name in `config.py`, wait 20s for model warmup |
| Slow responses | Switch to faster model, reduce `MAX_TOKENS`, upgrade HF plan |
| Poor quality | Use 7B+ model, increase `MAX_TOKENS` to 1024+, lower `TEMPERATURE` |
| Rate limiting | Upgrade to HuggingFace Pro ($9/mo), implement caching |

---

## Technologies used

| Component | Technology |
|-----------|-----------|
| Backend API | FastAPI (Python) |
| LLM Provider | HuggingFace Inference API |
| Vector Database | ChromaDB |
| Embeddings | Alibaba-NLP/Qwen3-Embedding-0.6B |
| Authentication | Firebase Auth |
| Frontend | React 19 + TypeScript |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Build Tool | Vite |

---

## Licence and attribution

Original project: RetrievAI  
Copyright 2026 Muhammad Salman Khan

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for the original notices. The portfolio adaptation and revised documentation are maintained by **Fatima Ali**.

**Modifications:** The project documentation, portfolio branding and GitHub packaging have been revised. The original backend, frontend, dependency files and screenshots are retained without modification. The frontend package metadata separately declares MIT; original file headers and licensing files have been preserved.

**Original version:** 1.0  
**Portfolio status:** Prototype; live deployment not verified.
