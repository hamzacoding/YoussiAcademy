#!/bin/sh
set -e

echo "🚀 Starting Aesthetic Academy..."

# Wait for database to be ready
echo "⏳ Waiting for database..."
sleep 5

# Run Prisma migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy

echo "✅ Migrations complete!"

# Start the application
echo "🎨 Starting Next.js server..."
exec "$@"
