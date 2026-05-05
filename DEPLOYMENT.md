# Deployment Guide

This guide covers deploying the DummyJSON Admin Dashboard to various platforms.

## Pre-Deployment Checklist

- [ ] All tests pass: `npm run lint && npx tsc --noEmit && npm run build`
- [ ] Environment variables configured
- [ ] Database/API endpoints verified
- [ ] Security review completed
- [ ] Performance tested
- [ ] Backup created

## Environment Variables

Create `.env.production.local` with:

```env
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-production-secret-here
```

Generate a secure secret:
```bash
openssl rand -base64 32
```

## Option 1: Vercel (Recommended)

Vercel is the official Next.js hosting platform with zero-config deployment.

### Step 1: Connect Repository

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Select your GitHub repository
4. Vercel auto-detects Next.js

### Step 2: Configure Environment

1. Go to Settings → Environment Variables
2. Add:
   - `NEXTAUTH_URL`: `https://your-project.vercel.app`
   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`

### Step 3: Deploy

1. Click "Deploy"
2. Wait for build to complete
3. Your app is live at `https://your-project.vercel.app`

### Step 4: Custom Domain (Optional)

1. Go to Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed

### Automatic Deployments

- Every push to `main` triggers automatic deployment
- Preview deployments for pull requests
- Rollback to previous deployments anytime

## Option 2: Netlify

### Step 1: Connect Repository

1. Go to [netlify.com](https://netlify.com)
2. Click "New site from Git"
3. Select GitHub and authorize
4. Select your repository

### Step 2: Configure Build

1. Build command: `npm run build`
2. Publish directory: `.next`
3. Node version: 18

### Step 3: Environment Variables

1. Go to Site settings → Build & deploy → Environment
2. Add:
   - `NEXTAUTH_URL`: Your Netlify domain
   - `NEXTAUTH_SECRET`: Your secret

### Step 4: Deploy

1. Click "Deploy site"
2. Wait for build
3. Your app is live

## Option 3: Docker + Cloud Run (Google Cloud)

### Step 1: Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npm run build

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
```

### Step 2: Create .dockerignore

```
node_modules
npm-debug.log
.git
.gitignore
README.md
.env.local
.next
out
build
dist
```

### Step 3: Build Docker Image

```bash
docker build -t dummyjson-admin:latest .
```

### Step 4: Test Locally

```bash
docker run -p 3000:3000 \
  -e NEXTAUTH_URL=http://localhost:3000 \
  -e NEXTAUTH_SECRET=test-secret \
  dummyjson-admin:latest
```

### Step 5: Push to Google Container Registry

```bash
# Configure Docker
gcloud auth configure-docker

# Tag image
docker tag dummyjson-admin:latest gcr.io/YOUR_PROJECT_ID/dummyjson-admin:latest

# Push image
docker push gcr.io/YOUR_PROJECT_ID/dummyjson-admin:latest
```

### Step 6: Deploy to Cloud Run

```bash
gcloud run deploy dummyjson-admin \
  --image gcr.io/YOUR_PROJECT_ID/dummyjson-admin:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars NEXTAUTH_URL=https://YOUR_CLOUD_RUN_URL,NEXTAUTH_SECRET=YOUR_SECRET
```

## Option 4: AWS Amplify

### Step 1: Connect Repository

1. Go to AWS Amplify Console
2. Click "New app" → "Host web app"
3. Select GitHub and authorize
4. Select your repository and branch

### Step 2: Configure Build

1. Build settings auto-detected for Next.js
2. Review and confirm

### Step 3: Environment Variables

1. Go to App settings → Environment variables
2. Add:
   - `NEXTAUTH_URL`: Your Amplify domain
   - `NEXTAUTH_SECRET`: Your secret

### Step 4: Deploy

1. Click "Save and deploy"
2. Wait for build and deployment
3. Your app is live

## Option 5: DigitalOcean App Platform

### Step 1: Connect Repository

1. Go to DigitalOcean App Platform
2. Click "Create App"
3. Select GitHub and authorize
4. Select your repository

### Step 2: Configure

1. Select `main` branch
2. Set build command: `npm run build`
3. Set run command: `npm start`
4. Set HTTP port: `3000`

### Step 3: Environment Variables

1. Add:
   - `NEXTAUTH_URL`: Your DigitalOcean app URL
   - `NEXTAUTH_SECRET`: Your secret

### Step 4: Deploy

1. Click "Create Resources"
2. Wait for deployment
3. Your app is live

## Option 6: Self-Hosted (VPS)

### Step 1: Prepare Server

```bash
# SSH into your server
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt install -y nodejs

# Install PM2 (process manager)
npm install -g pm2

# Install Nginx (reverse proxy)
apt install -y nginx
```

### Step 2: Clone Repository

```bash
cd /var/www
git clone https://github.com/YOUR_USERNAME/dummyjson-admin.git
cd dummyjson-admin
```

### Step 3: Install Dependencies

```bash
npm install
npm run build
```

### Step 4: Configure Environment

```bash
cp .env.example .env.production.local
# Edit with your production values
nano .env.production.local
```

### Step 5: Start with PM2

```bash
pm2 start npm --name "dummyjson-admin" -- start
pm2 save
pm2 startup
```

### Step 6: Configure Nginx

Create `/etc/nginx/sites-available/dummyjson-admin`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
ln -s /etc/nginx/sites-available/dummyjson-admin /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Step 7: SSL Certificate (Let's Encrypt)

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

## Monitoring & Maintenance

### Health Checks

```bash
# Check application status
curl https://your-domain.com/api/health

# Check logs
pm2 logs dummyjson-admin

# Monitor resources
pm2 monit
```

### Backup Strategy

```bash
# Backup database (if applicable)
pg_dump your_database > backup.sql

# Backup environment
cp .env.production.local backup.env

# Backup code
git tag v1.0.0
git push origin v1.0.0
```

### Update Deployment

```bash
# Pull latest code
git pull origin main

# Install dependencies
npm install

# Build
npm run build

# Restart application
pm2 restart dummyjson-admin
```

## Performance Optimization

### Enable Caching

```nginx
# In Nginx config
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### Enable Compression

```nginx
gzip on;
gzip_types text/plain text/css text/javascript application/json;
gzip_min_length 1000;
```

### Use CDN

- Cloudflare (free tier available)
- AWS CloudFront
- Bunny CDN

## Security Hardening

### HTTPS Only

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

### Security Headers

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
```

### Rate Limiting

```nginx
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

location /api/ {
    limit_req zone=api burst=20 nodelay;
}
```

## Troubleshooting

### Application won't start

```bash
# Check logs
npm run dev

# Check environment variables
echo $NEXTAUTH_URL
echo $NEXTAUTH_SECRET

# Check port availability
lsof -i :3000
```

### Build fails

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### High memory usage

```bash
# Check process
ps aux | grep node

# Restart application
pm2 restart dummyjson-admin

# Check for memory leaks
node --inspect app.js
```

### Slow performance

```bash
# Check build size
npm run build
du -sh .next

# Analyze bundle
npm install -g next-bundle-analyzer
ANALYZE=true npm run build
```

## Rollback Procedure

### Vercel
1. Go to Deployments
2. Click on previous deployment
3. Click "Redeploy"

### Docker
```bash
# List images
docker images

# Run previous version
docker run -p 3000:3000 dummyjson-admin:v1.0.0
```

### Git
```bash
# Revert to previous commit
git revert HEAD
git push origin main

# Or reset to specific commit
git reset --hard v1.0.0
git push -f origin main
```

## Monitoring Tools

- **Vercel Analytics**: Built-in
- **Sentry**: Error tracking
- **LogRocket**: Session replay
- **New Relic**: Performance monitoring
- **Datadog**: Infrastructure monitoring

## Support

For deployment issues:
- Check platform documentation
- Review application logs
- Open an issue on GitHub
- Contact platform support

---

**Your application is now ready for production!**
