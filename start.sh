#!/usr/bin/env bash
set -e

echo "1/4 - Nettoyage des anciens collecteurs de logs..."
docker rm -f obs-filebeat obs-fluent-bit 2>/dev/null || true

echo "2/4 - Démarrage de l'application (Frontend, Microservices, PostgreSQL)..."
docker compose up -d --no-build

echo "3/4 - Démarrage de la stack Métriques & Traces (OTel, Jaeger, Prometheus, Grafana)..."
docker compose -f observability/common/docker-compose.yml up -d --no-build

echo "4/4 - Démarrage de la stack Logs (OpenSearch + Fluent Bit)..."
docker compose -f observability/opensearch/docker-compose.yml up -d --no-build

echo ""
echo "État des conteneurs ObservaLab :"
docker ps --filter "name=^/obs-" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
