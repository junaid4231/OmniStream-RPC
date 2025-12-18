# Quick Start Guide

## Prerequisites Check

✅ Node.js 18+ installed  
✅ pnpm installed (`npm install -g pnpm`)

## Step 1: Install Dependencies

```bash
pnpm install
```

## Step 2: Start Services

Open **4 separate terminal windows**:

### Terminal 1 - Translation Service
```bash
cd translation-service
pnpm start
```
**Expected Output:**
```
Translation Service listening on 0.0.0.0:50051
```

### Terminal 2 - Audio Service
```bash
cd audio-service
pnpm start
```
**Expected Output:**
```
Audio Service listening on 0.0.0.0:50052
```

### Terminal 3 - API Gateway
```bash
cd api-gateway
pnpm start
```
**Expected Output:**
```
API Gateway running on http://localhost:3000
Available endpoints:
  POST /api/messages/text
  POST /api/messages/audio
  POST /api/users/language
  GET  /api/messages/history
  POST /api/concurrency/demo
  GET  /api/performance/comparison
  GET  /api/performance/metrics
```

### Terminal 4 - React Client
```bash
cd client
pnpm dev
```
**Expected Output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

## Step 3: Verify Services

1. **Check API Gateway Health:**
   - Open browser: http://localhost:3000/health
   - Should see: `{"status":"ok","service":"API Gateway"}`

2. **Open React Client:**
   - Open browser: http://localhost:5173
   - Should see the chat interface

## Step 4: Test with Postman

1. **Import Collection:**
   - Open Postman
   - Click "Import"
   - Select `postman-collection.json` from project root
   - Collection will be imported with all endpoints

2. **Test Endpoints:**
   - Start with "Health Check" to verify API Gateway is running
   - Use "Set User Language" to set a language
   - Use "Send Text Message" to test translation
   - Use "Send Audio Message" to test audio processing
   - Use "Get Chat History" to see stored messages
   - Use "Concurrency Demo" to test concurrent requests
   - Use "Performance Comparison" to see REST vs gRPC metrics

## Step 5: Test React Client

1. Open http://localhost:5173
2. Select a target language (e.g., Spanish)
3. Type "hello" and click "Send Text"
4. Should see translated text "hola"
5. Try uploading an audio file and sending it
6. Check chat history to see all messages

## Troubleshooting

### Services Won't Start

**Check if ports are in use:**
- Port 3000 (API Gateway)
- Port 50051 (Translation Service)
- Port 50052 (Audio Service)
- Port 5173 (React Client)

**Windows:**
```powershell
netstat -ano | findstr :3000
netstat -ano | findstr :50051
netstat -ano | findstr :50052
```

**Kill process if needed:**
```powershell
taskkill /PID <process_id> /F
```

### gRPC Connection Errors

If you see errors like "Failed to connect" or "Connection refused":

1. Make sure Translation Service is running on port 50051
2. Make sure Audio Service is running on port 50052
3. Check console logs for any errors
4. Verify proto files exist in correct locations

### Module Not Found Errors

```bash
# Reinstall dependencies
pnpm install

# Clear cache if needed
pnpm store prune
```

### React Client Not Loading

1. Check if API Gateway is running
2. Check browser console for errors
3. Verify CORS is enabled in API Gateway (it should be)
4. Check network tab for failed requests

## Testing Checklist

- [ ] All 4 services start without errors
- [ ] Health check endpoint returns OK
- [ ] React client loads in browser
- [ ] Can set user language via API
- [ ] Can send text message and get translation
- [ ] Can send audio message and get response
- [ ] Can retrieve chat history
- [ ] Concurrency demo works
- [ ] Performance comparison shows metrics
- [ ] Console logs show gRPC calls

## Next Steps

1. Take screenshots of Postman requests/responses
2. Take screenshots of performance metrics
3. Test with multiple concurrent requests
4. Review REPORT.md and ANALYSIS.md
5. Prepare submission package

## Important Notes

- **Always start Translation and Audio services BEFORE API Gateway**
- **Keep all 4 terminals open while testing**
- **Use Postman collection for systematic testing**
- **Check console logs for performance metrics**
- **Take screenshots for submission**

