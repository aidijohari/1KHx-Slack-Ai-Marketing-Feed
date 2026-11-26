#!/usr/bin/env bash
# Builds the Lambda zip (src + production dependencies) and uploads it to the existing
# 1khx-marketing-feed function. One-time provisioning is described in infra/README.md.
set -euo pipefail
PROFILE="${AWS_PROFILE:-Claude}"
REGION=ap-southeast-2
FUNCTION=1khx-marketing-feed

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BUILD="$(mktemp -d)"
trap 'rm -rf "$BUILD"' EXIT

cp -R "$ROOT/src" "$ROOT/package.json" "$ROOT/package-lock.json" "$BUILD/"
(cd "$BUILD" && npm ci --omit=dev --silent && zip -qr function.zip src node_modules package.json)
ls -lh "$BUILD/function.zip" | awk '{print "zip size", $5}'

if [[ "${1:-}" == "--zip-only" ]]; then
  cp "$BUILD/function.zip" "$ROOT/infra/function.zip"
  echo "wrote infra/function.zip"
  exit 0
fi

aws lambda update-function-code --profile "$PROFILE" --region "$REGION" \
  --function-name "$FUNCTION" --zip-file "fileb://$BUILD/function.zip" \
  --query '[FunctionName,LastUpdateStatus,CodeSize]' --output text
