# Postman Collection Guide

## API Endpoints for Testing

### Base URL
```
http://localhost:3000
```

### 1. Set User Language
**POST** `/api/users/language`

**Request Body:**
```json
{
  "userId": "user_123",
  "language": "en"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User user_123 language set to en"
}
```

---

### 2. Send Text Message
**POST** `/api/messages/text`

**Request Body:**
```json
{
  "userId": "user_123",
  "text": "hello",
  "targetLanguage": "es"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": {
    "id": "1234567890",
    "userId": "user_123",
    "type": "text",
    "originalText": "hello",
    "translatedText": "hola",
    "sourceLanguage": "en",
    "targetLanguage": "es",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "grpcMetrics": {
      "responseTime": 15,
      "requestSize": 45,
      "responseSize": 60,
      "protocol": "gRPC"
    }
  },
  "performance": {
    "translationTime": "20ms",
    "grpcMetrics": { ... }
  }
}
```

---

### 3. Send Audio Message
**POST** `/api/messages/audio`

**Request Body:**
```json
{
  "userId": "user_123",
  "audioData": "base64EncodedAudioDataHere...",
  "targetLanguage": "es"
}
```

**Note:** `audioData` should be base64-encoded audio file content.

**Expected Response:**
```json
{
  "success": true,
  "message": {
    "id": "1234567891",
    "userId": "user_123",
    "type": "audio",
    "originalAudioSize": 1024,
    "translatedAudioSize": 1024,
    "translatedAudioData": "base64EncodedTranslatedAudio...",
    "sourceLanguage": "en",
    "targetLanguage": "es",
    "timestamp": "2024-01-01T12:00:01.000Z",
    "grpcMetrics": {
      "responseTime": 25,
      "requestSize": 1365,
      "responseSize": 1365,
      "protocol": "gRPC"
    }
  },
  "performance": {
    "audioProcessingTime": "30ms",
    "grpcMetrics": { ... },
    "base64Overhead": "341 bytes (REST requires base64 encoding)"
  }
}
```

---

### 4. Get Chat History
**GET** `/api/messages/history?userId=user_123`

**Query Parameters:**
- `userId` (optional): Filter messages by user ID

**Expected Response:**
```json
{
  "success": true,
  "messages": [
    {
      "id": "1234567890",
      "userId": "user_123",
      "type": "text",
      "originalText": "hello",
      "translatedText": "hola",
      ...
    }
  ],
  "count": 1
}
```

---

### 5. Concurrency Demo
**POST** `/api/concurrency/demo`

**Request Body:**
```json
{
  "userId": "user_123",
  "texts": ["hello", "world", "how are you"],
  "targetLanguage": "es"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Processed 3 requests concurrently",
  "results": [
    {
      "success": true,
      "index": 1,
      "result": { ... },
      "time": 15
    },
    ...
  ],
  "summary": {
    "totalTime": 20,
    "avgTime": 6.67,
    "successful": 3,
    "total": 3
  },
  "explanation": {
    "title": "Scalability Analysis",
    "points": [
      "gRPC uses HTTP/2 which supports multiplexing...",
      ...
    ]
  }
}
```

---

### 6. Performance Comparison
**GET** `/api/performance/comparison`

**Expected Response:**
```json
{
  "success": true,
  "report": {
    "rest": {
      "totalRequests": 10,
      "average": {
        "responseTime": 50,
        "payloadSize": 250,
        "requestSize": 200,
        "totalSize": 450
      }
    },
    "grpc": {
      "totalRequests": 10,
      "average": {
        "responseTime": 30,
        "payloadSize": 180,
        "requestSize": 150,
        "totalSize": 330
      }
    },
    "comparison": {
      "responseTime": {
        "rest": 50,
        "grpc": 30,
        "improvement": "40.00%"
      },
      ...
    },
    "observations": [
      {
        "category": "Response Time",
        "finding": "gRPC is 40.00% faster",
        "reason": "..."
      },
      ...
    ]
  }
}
```

---

### 7. Get All Metrics
**GET** `/api/performance/metrics`

**Expected Response:**
```json
{
  "success": true,
  "metrics": {
    "rest": [ ... ],
    "grpc": [ ... ]
  }
}
```

---

### 8. Clear Metrics
**POST** `/api/performance/clear`

**Expected Response:**
```json
{
  "success": true,
  "message": "Performance metrics cleared"
}
```

---

### 9. Health Check
**GET** `/health`

**Expected Response:**
```json
{
  "status": "ok",
  "service": "API Gateway"
}
```

---

## Testing Workflow

1. **Start Services**: Make sure Translation Service (port 50051), Audio Service (port 50052), and API Gateway (port 3000) are running.

2. **Set Language**: First, set a user's language preference.

3. **Send Messages**: Send text and audio messages to test translation and processing.

4. **Check History**: Retrieve chat history to verify messages are stored.

5. **Test Concurrency**: Use the concurrency demo endpoint to test multiple simultaneous requests.

6. **Compare Performance**: Use the performance comparison endpoint to see REST vs gRPC metrics.

7. **Capture Screenshots**: Take screenshots of:
   - Request/Response in Postman
   - Performance metrics
   - Comparison reports
   - Console logs showing gRPC calls

## Notes for Screenshots

- Show request body and response in Postman
- Show response times in Postman
- Show performance comparison results
- Show console logs from API Gateway showing gRPC calls
- Show console logs from gRPC services

