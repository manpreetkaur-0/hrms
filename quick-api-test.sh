#!/bin/bash

# Get fresh token
echo "Getting fresh admin token..."
RESPONSE=$(curl -s -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"password123"}')
echo "Login response: $RESPONSE"

TOKEN=$(echo $RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
echo "Extracted token: ${TOKEN:0:50}..."

if [ -z "$TOKEN" ]; then
  echo "Failed to get token"
  exit 1
fi

echo ""
echo "Testing employees API..."
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/employees

echo ""
echo ""
echo "Testing departments API..."
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/departments

echo ""
echo ""
echo "Testing designations API..."
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/designations