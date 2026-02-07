Pdf RAG
=======

A simple PDF-based question-answering demo. You upload one or more PDF files, they are embedded into a vector store, and you can then chat with an AI assistant that answers using the uploaded documents.

## Tech stack

- **Client**: Next.js (App Router, React, Tailwind) in `client/`
- **Server**: Node.js + Express + LangChain in `server/`
- **Vector store**: Qdrant
- **Queue**: Valkey/Redis + BullMQ

## Prerequisites

- Node.js and pnpm (or npm) installed
- Docker installed (for Qdrant and Valkey)
- An OpenAI API key configured in the server code or environment

## Run locally

1. **Start services** (Qdrant and Valkey) from the project root:
   ```bash
   docker compose up
   ```
2. **Install and start the server**:
   ```bash
   cd server
   pnpm install  
   pnpm dev       

   ```
3. **Install and start the client** (in a new terminal):
   ```bash
   cd client
   pnpm install 
   pnpm dev       
   ```

The client runs on `http://localhost:3000` and the server on `http://localhost:8000`.

## Usage

1. Open the client in your browser.
2. Use the **Upload PDF File** panel to upload a PDF.
3. After processing, ask questions in the chat panel; answers are grounded in the uploaded PDFs.

