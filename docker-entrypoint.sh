#!/bin/sh
set -e

echo "🚀 Starting YoussiAcademy..."

# Wait for database to be ready
echo "⏳ Waiting for database..."
sleep 5

# Run Prisma migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy

# Seed default accounts
echo "🌱 Seeding default accounts..."
npx prisma db seed || echo "⚠️  Seed already done or failed (non-blocking)"

echo "✅ Setup complete!"

# Start the application
echo "🎨 Starting Next.js server..."
exec "$@"
