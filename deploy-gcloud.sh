#!/bin/bash
# deploy-gcloud.sh
# Run this to deploy Mintogram to Google Cloud using your $350k credits
#
# Prerequisites:
#   1. Install gcloud CLI: https://cloud.google.com/sdk/docs/install
#   2. Run: gcloud auth login
#   3. Create a project: gcloud projects create mintogram-app
#   4. Enable billing on your startup account
#   5. Set your project: gcloud config set project mintogram-app

set -e

PROJECT_ID="mintogram-app"         # Change to your GCP project ID
REGION="us-central1"               # Cheapest Cloud Run region
BACKEND_SERVICE="mintogram-backend"
FRONTEND_BUCKET="mintogram-frontend-$(date +%s)"

echo "🚀 Deploying Mintogram to Google Cloud"
echo "   Project: $PROJECT_ID"
echo "   Region:  $REGION"

# ── 1. ENABLE REQUIRED APIs ───────────────────────────────
echo ""
echo "📡 Enabling GCP APIs..."
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  storage.googleapis.com \
  sqladmin.googleapis.com \
  secretmanager.googleapis.com \
  --project=$PROJECT_ID

# ── 2. STORE SECRETS IN SECRET MANAGER ───────────────────
# (Much safer than env vars directly in Cloud Run)
echo ""
echo "🔐 Storing secrets..."
echo -n "$DATABASE_URL"            | gcloud secrets create DATABASE_URL            --data-file=- --project=$PROJECT_ID 2>/dev/null || true
echo -n "$DEPLOYER_PRIVATE_KEY"    | gcloud secrets create DEPLOYER_PRIVATE_KEY    --data-file=- --project=$PROJECT_ID 2>/dev/null || true
echo -n "$JWT_SECRET"              | gcloud secrets create JWT_SECRET              --data-file=- --project=$PROJECT_ID 2>/dev/null || true
echo -n "$RPC_ETHEREUM"            | gcloud secrets create RPC_ETHEREUM            --data-file=- --project=$PROJECT_ID 2>/dev/null || true
echo -n "$RPC_BNB"                 | gcloud secrets create RPC_BNB                 --data-file=- --project=$PROJECT_ID 2>/dev/null || true
echo -n "$RPC_POLYGON"             | gcloud secrets create RPC_POLYGON             --data-file=- --project=$PROJECT_ID 2>/dev/null || true

# ── 3. BUILD & DEPLOY BACKEND TO CLOUD RUN ───────────────
echo ""
echo "🐳 Building and deploying backend..."
cd backend

gcloud run deploy $BACKEND_SERVICE \
  --source . \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 10 \
  --memory 512Mi \
  --cpu 1 \
  --port 8080 \
  --set-secrets="DATABASE_URL=DATABASE_URL:latest,JWT_SECRET=JWT_SECRET:latest,RPC_ETHEREUM=RPC_ETHEREUM:latest,RPC_BNB=RPC_BNB:latest,RPC_POLYGON=RPC_POLYGON:latest" \
  --set-env-vars="NODE_ENV=production" \
  --project=$PROJECT_ID

BACKEND_URL=$(gcloud run services describe $BACKEND_SERVICE --region=$REGION --project=$PROJECT_ID --format='value(status.url)')
echo "   ✅ Backend live at: $BACKEND_URL"
cd ..

# ── 4. BUILD FRONTEND ──────────────────────────────────────
echo ""
echo "⚛️  Building frontend..."
cd frontend
VITE_API_URL=$BACKEND_URL npm run build
cd ..

# ── 5. DEPLOY FRONTEND TO CLOUD STORAGE + CDN ────────────
echo ""
echo "🌐 Deploying frontend to Cloud Storage..."
gsutil mb -p $PROJECT_ID -l $REGION gs://$FRONTEND_BUCKET 2>/dev/null || true
gsutil web set -m index.html -e index.html gs://$FRONTEND_BUCKET
gsutil iam ch allUsers:objectViewer gs://$FRONTEND_BUCKET
gsutil -m cp -r frontend/dist/* gs://$FRONTEND_BUCKET/

FRONTEND_URL="https://storage.googleapis.com/$FRONTEND_BUCKET/index.html"
echo "   ✅ Frontend live at: $FRONTEND_URL"

# ── 6. OPTIONAL: CLOUD SQL (PostgreSQL) ───────────────────
# Uncomment to create a Cloud SQL instance (~$7/month with startup credits)
# echo ""
# echo "🗄️  Creating Cloud SQL instance..."
# gcloud sql instances create mintogram-db \
#   --database-version=POSTGRES_15 \
#   --tier=db-f1-micro \
#   --region=$REGION \
#   --project=$PROJECT_ID
#
# gcloud sql databases create mintogram --instance=mintogram-db --project=$PROJECT_ID
# gcloud sql users set-password postgres --instance=mintogram-db --password=YOUR_PASSWORD --project=$PROJECT_ID

echo ""
echo "═══════════════════════════════════════════════"
echo "✅ Mintogram deployed!"
echo ""
echo "   Backend API:  $BACKEND_URL"
echo "   Frontend:     $FRONTEND_URL"
echo "   GCP Console:  https://console.cloud.google.com/run?project=$PROJECT_ID"
echo ""
echo "💡 Cost estimate with $350k credits:"
echo "   Cloud Run:     ~\$10-50/month (scales to zero when idle)"
echo "   Cloud Storage: ~\$1-5/month"
echo "   Cloud SQL:     ~\$7/month (if enabled)"
echo "   Total:         ~\$20-60/month → your credits last YEARS"
echo "═══════════════════════════════════════════════"
