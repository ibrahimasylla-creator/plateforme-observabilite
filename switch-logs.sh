#!/usr/bin/env bash
set -e

TARGET="$1"

if [ "$TARGET" = "elk" ]; then
  echo "Basculement vers la stack ELK (Elasticsearch + Kibana)..."
  docker compose -f observability/opensearch/docker-compose.yml down 2>/dev/null || true
  docker compose -f observability/elk/docker-compose.yml up -d --no-build
  echo "ELK démarré. Kibana accessible sur http://localhost:5601 (patienter ~45s au premier lancement)."
elif [ "$TARGET" = "opensearch" ]; then
  echo "Basculement vers OpenSearch..."
  docker compose -f observability/elk/docker-compose.yml down 2>/dev/null || true
  docker compose -f observability/opensearch/docker-compose.yml up -d --no-build
  echo "OpenSearch démarré. Dashboards accessible sur http://localhost:5602."
else
  echo "Usage: ./switch-logs.sh [elk|opensearch]"
  exit 1
fi
