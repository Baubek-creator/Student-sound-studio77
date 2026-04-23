#!/bin/bash
# Student Podcast Channel — start both backend and frontend

echo "🎙️  Starting Student Podcast Channel..."

# Start Flask backend
echo "▶  Starting backend on http://localhost:5000"
python server/app.py &
BACKEND_PID=$!

# Wait for backend to be ready
sleep 2

# Start Vite dev server
echo "▶  Starting frontend on http://localhost:5173"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅  Both servers running!"
echo "   Frontend → http://localhost:5173"
echo "   Backend  → http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Handle Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
