# Distributed Chat System - PDC Lab Exam

A distributed chat system using REST APIs and gRPC with Protocol Buffers.

## Architecture

- **Client (React)** → REST API Gateway → gRPC Services (Translation, Audio)
- Client ↔ API Gateway: REST (JSON)
- API Gateway ↔ Services: gRPC (Protocol Buffers)

## Quick Start

### Option 1: Use Start Scripts (Easiest)

**Windows:**
```bash
START_SERVICES.bat
```

**Linux/Mac:**
```bash
chmod +x START_SERVICES.sh
./START_SERVICES.sh
```

### Option 2: Manual Start

See [QUICK_START.md](QUICK_START.md) for detailed instructions.

## Project Structure

```
pdc-chat-system/
├── client/                 # React frontend
├── api-gateway/            # REST API Gateway (Express)
├── translation-service/    # gRPC Translation Service
├── audio-service/          # gRPC Audio Service
└── proto/                  # Shared Protocol Buffer definitions
```

## Setup

1. **Install dependencies:**
```bash
pnpm install
```

2. **Start services** (see QUICK_START.md for details):
   - Translation Service (port 50051)
   - Audio Service (port 50052)
   - API Gateway (port 3000)
   - React Client (port 5173)

## Ports

- API Gateway: `http://localhost:3000`
- Translation Service: `localhost:50051`
- Audio Service: `localhost:50052`
- React Client: `http://localhost:5173`

## API Endpoints

### Core Endpoints
- `POST /api/messages/text` - Send text message
- `POST /api/messages/audio` - Send audio message
- `POST /api/users/language` - Set user language
- `GET /api/messages/history` - Fetch chat history

### Additional Endpoints
- `POST /api/concurrency/demo` - Test concurrent requests
- `GET /api/performance/comparison` - REST vs gRPC comparison
- `GET /api/performance/metrics` - All performance metrics
- `POST /api/performance/clear` - Clear metrics
- `GET /health` - Health check

## Testing

### Postman Collection
Import `postman-collection.json` into Postman for easy testing.

### React Client
Open `http://localhost:5173` in your browser after starting all services.

## Documentation

- [QUICK_START.md](QUICK_START.md) - Quick start guide
- [SETUP.md](SETUP.md) - Detailed setup instructions
- [POSTMAN_COLLECTION.md](POSTMAN_COLLECTION.md) - API testing guide
- [REPORT.md](REPORT.md) - Performance analysis report
- [ANALYSIS.md](ANALYSIS.md) - Analysis questions answers
- [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md) - Submission checklist

# OmniStream-RPC
