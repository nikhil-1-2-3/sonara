#!/usr/bin/env bash
set -e

echo "=== SONORA Platform Dev Bootstrap ==="

# Check docker
if ! command -v docker &> /dev/null; then
  echo "Error: docker is not installed or not in PATH."
  exit 1
fi

echo "1. Starting core infrastructure (MySQL, Redis, RabbitMQ)..."
docker compose up -d mysql redis rabbitmq

echo "Waiting for MySQL 8 to become healthy..."
until docker compose exec -T mysql mysqladmin ping -h localhost -u root -psonora_root_password_secure &> /dev/null; do
  sleep 2
  echo -n "."
done
echo " MySQL is ready!"

echo "2. Building & starting all SONORA microservices..."
docker compose up -d --build

echo "3. Waiting for API Gateway and services..."
sleep 5

echo "Checking gateway health:"
curl -f http://localhost:8080/health || echo "Gateway warming up..."

echo "=== SONORA is running ==="
echo "Web App: http://localhost:3080"
echo "API Gateway: http://localhost:8080"
echo "RabbitMQ Management: http://localhost:15672 (user: sonora_broker, pass: sonora_broker_secret)"

