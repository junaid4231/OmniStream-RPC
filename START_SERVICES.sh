#!/bin/bash

echo "Starting Distributed Chat System Services..."
echo ""

# Start Translation Service
echo "Starting Translation Service..."
cd translation-service
pnpm start &
TRANSLATION_PID=$!
cd ..

sleep 2

# Start Audio Service
echo "Starting Audio Service..."
cd audio-service
pnpm start &
AUDIO_PID=$!
cd ..

sleep 2

# Start API Gateway
echo "Starting API Gateway..."
cd api-gateway
pnpm start &
GATEWAY_PID=$!
cd ..

sleep 2

# Start React Client
echo "Starting React Client..."
cd client
pnpm dev &
CLIENT_PID=$!
cd ..

echo ""
echo "All services are starting..."
echo ""
echo "Services:"
echo "  - Translation Service: http://localhost:50051 (PID: $TRANSLATION_PID)"
echo "  - Audio Service: http://localhost:50052 (PID: $AUDIO_PID)"
echo "  - API Gateway: http://localhost:3000 (PID: $GATEWAY_PID)"
echo "  - React Client: http://localhost:5173 (PID: $CLIENT_PID)"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user interrupt
trap "kill $TRANSLATION_PID $AUDIO_PID $GATEWAY_PID $CLIENT_PID; exit" INT
wait

