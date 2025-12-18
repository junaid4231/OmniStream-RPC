# Setup Instructions

## Prerequisites

- Node.js 18+ installed
- pnpm installed (`npm install -g pnpm`)

## Installation

1. **Install dependencies:**
```bash
pnpm install
```

This will install dependencies for all workspaces:
- client
- api-gateway
- translation-service
- audio-service

## Running the Services

### Option 1: Run Each Service Separately (Recommended for Development)

**Terminal 1 - Translation Service:**
```bash
cd translation-service
pnpm start
```
Expected output: `Translation Service listening on 0.0.0.0:50051`

**Terminal 2 - Audio Service:**
```bash
cd audio-service
pnpm start
```
Expected output: `Audio Service listening on 0.0.0.0:50052`

**Terminal 3 - API Gateway:**
```bash
cd api-gateway
pnpm start
```
Expected output: `API Gateway running on http://localhost:3000`

**Terminal 4 - React Client:**
```bash
cd client
pnpm dev
```
Expected output: `Local: http://localhost:5173`

### Option 2: Use Root Scripts

From the root directory, you can run:
```bash
# Start all services (in background)
pnpm run start:all

# Or start individually
pnpm run start:translation
pnpm run start:audio
pnpm run start:gateway
pnpm run start:client
```

## Verify Services are Running

1. **Check API Gateway:**
   - Open browser: `http://localhost:3000/health`
   - Should return: `{"status":"ok","service":"API Gateway"}`

2. **Check React Client:**
   - Open browser: `http://localhost:5173`
   - Should see the chat interface

3. **Test with Postman:**
   - Use the endpoints from `POSTMAN_COLLECTION.md`
   - Make sure Translation and Audio services are running before testing

## Troubleshooting

### Port Already in Use

If you get "port already in use" errors:

- **Port 3000 (API Gateway)**: Change in `api-gateway/src/server.js`
- **Port 50051 (Translation)**: Change in `translation-service/src/server.js`
- **Port 50052 (Audio)**: Change in `audio-service/src/server.js`
- **Port 5173 (Client)**: Change in `client/vite.config.js`

### gRPC Connection Errors

If you see gRPC connection errors:

1. Make sure Translation Service is running on port 50051
2. Make sure Audio Service is running on port 50052
3. Check that the proto files are in the correct locations
4. Verify the gRPC client configurations in `api-gateway/src/grpc-clients/`

### Module Not Found Errors

If you get module not found errors:

1. Run `pnpm install` from the root directory
2. Make sure you're using Node.js 18+
3. Check that all package.json files have correct dependencies

## Development Mode

For development with auto-reload:

```bash
# In each service directory
pnpm dev
```

This uses Node.js `--watch` flag for automatic reloading on file changes.

## Production Build

```bash
# Build React client
cd client
pnpm build

# The built files will be in client/dist/
```

## Testing the System

1. **Start all services** (as described above)

2. **Open React client** in browser: `http://localhost:5173`

3. **Test Text Messages:**
   - Select a target language (e.g., Spanish)
   - Type "hello" and send
   - Should see translated text "hola"

4. **Test Audio Messages:**
   - Select an audio file
   - Choose target language
   - Send audio message
   - Should receive translated audio response

5. **Test Performance:**
   - Send multiple messages
   - Check `/api/performance/comparison` endpoint
   - View performance metrics

6. **Test Concurrency:**
   - Use Postman to call `/api/concurrency/demo`
   - Send array of texts to test concurrent processing

## Project Structure

```
pdc-chat-system/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API client
│   │   └── App.jsx
│   └── package.json
├── api-gateway/            # REST API Gateway
│   ├── src/
│   │   ├── routes/         # Express routes
│   │   ├── controllers/    # Request handlers
│   │   ├── grpc-clients/   # gRPC client stubs
│   │   ├── middleware/     # Express middleware
│   │   └── utils/          # Utility functions
│   └── package.json
├── translation-service/    # gRPC Translation Service
│   ├── src/
│   │   └── server.js
│   ├── proto/
│   │   └── translation.proto
│   └── package.json
├── audio-service/          # gRPC Audio Service
│   ├── src/
│   │   └── server.js
│   ├── proto/
│   │   └── audio.proto
│   └── package.json
├── proto/                  # Shared proto files
│   ├── translation.proto
│   └── audio.proto
└── package.json           # Root workspace config
```

## Next Steps

1. Read `REPORT.md` for performance analysis
2. Read `ANALYSIS.md` for answers to analysis questions
3. Use `POSTMAN_COLLECTION.md` for API testing
4. Take screenshots of Postman requests and performance metrics for submission

