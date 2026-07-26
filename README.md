# Automated Student Planner (ASP) - Monorepo & Platform Foundation

> **AI-Powered Student Productivity & Knowledge Workspace**  
> Combining document-centric intelligence (NotebookLM) with structured personal knowledge & study planning (Notion).

---

## 🌟 Architecture Overview (Phase 1 Foundation)

This repository contains the complete production-grade foundation for **Automated Student Planner (ASP)** built with Next.js 15, React 19, TypeScript, PostgreSQL (with `pgvector`), Prisma ORM, and Tailwind CSS.

### Key Architectural Characteristics
- **Pluggable AI Provider Abstraction (`ILLMProvider`)**: Designed with Dependency Inversion (SOLID). Primary provider is **Google Gemini API**, with zero-refactor swap stubs for OpenAI, Ollama, and Groq.
- **PostgreSQL & Vector Schema**: Full relational database schema with vector embedding support via `pgvector`.
- **Authentication & Security**: JWT-based session token system with bcrypt salt-hashing, Zod schema validation, and Next.js middleware protection.
- **Structured Logging & Error Handling**: Unified `LoggerService` and custom `AppError` hierarchy for predictable diagnostics.
- **Responsive UI Shell**: Dark-mode glassmorphic interface with collapsible sidebar, top navigation, workspace switcher, and theme toggle.

---

## 📁 Directory Structure

```text
automated-student-planner/
├── .env.example              # Environment variables template
├── docker-compose.yml        # PostgreSQL (pgvector) + Redis services
├── Dockerfile                # Production multi-stage Docker build
├── package.json              # Monorepo dependencies & development scripts
├── tsconfig.json             # Strict TypeScript configuration
├── vitest.config.ts          # Vitest testing setup
├── prisma/
│   └── schema.prisma         # Full ASP Database Schema (Users, Docs, Notes, Tasks, AI)
├── src/
│   ├── app/                  # Next.js App Router (Layouts, API Routes, Pages)
│   │   ├── (auth)/           # Login & Registration pages
│   │   ├── (dashboard)/      # Protected dashboard shell & module pages
│   │   └── api/              # Health & Auth REST API endpoints
│   ├── components/
│   │   ├── ui/               # Reusable UI primitives (Button, Card, Input, ThemeToggle)
│   │   └── layout/           # Shell Layout, Sidebar, Header, Workspace Switcher
│   ├── lib/
│   │   ├── env.ts            # Type-safe Zod Environment Parser
│   │   ├── logger.ts         # Structured LoggerService
│   │   ├── errors.ts         # Standardized Error Classes
│   │   ├── db.ts             # Prisma Client Singleton
│   │   ├── auth/             # JWT, Password Hashing & Auth Middleware
│   │   └── ai/               # Extensible AI Layer (Gemini, OpenAI, Ollama)
│   └── tests/                # Vitest Unit Test Suites
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js >= 20.x
- Docker & Docker Compose (for PostgreSQL + pgvector)

### 2. Environment Setup
Copy the `.env.example` file to `.env`:
```bash
cp .env.example .env
```
Ensure `GEMINI_API_KEY` is set if you want to perform AI completions using Google Gemini.

### 3. Start Database Services (Docker)
```bash
npm run docker:up
```

### 4. Generate Prisma Client & Database Push
```bash
npm run db:generate
npm run db:push
```

### 5. Run Unit Test Suite
```bash
npm test
```

### 6. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Phase 1 Verification Commands

- **Run Tests**: `npm test`
- **Check Health API**: `curl http://localhost:3000/api/health`
- **Build Production**: `npm run build`

---

## 📍 Phase Roadmap Status
- [x] **Phase 1**: Architecture & Project Foundation (Scaffolding, Auth, AI Abstraction, UI Shell, Database Schema)
- [ ] **Phase 2**: Document Ingestion Pipeline & Notion Block Editor
- [ ] **Phase 3**: RAG Vector Engine & AI Studio (Flashcards, Quizzes, Mindmaps)
- [ ] **Phase 4**: Universal Search, Study Analytics & Real-Time Collaboration
