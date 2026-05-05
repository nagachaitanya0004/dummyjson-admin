# GitHub Setup Guide

## Prerequisites

- Git installed on your machine
- GitHub account
- Repository created on GitHub (empty, no README)

## Step 1: Initialize Git Repository

If you haven't already initialized git in the project:

```bash
cd dummyjson-admin
git init
```

## Step 2: Add All Files

```bash
git add .
```

Verify files are staged:
```bash
git status
```

## Step 3: Create Initial Commit

```bash
git commit -m "feat: initial production-ready Next.js admin dashboard

- NextAuth.js authentication with DummyJSON API
- Zustand state management (auth, users, products stores)
- MUI v5 responsive design system
- Users module: table, search, pagination, detail view
- Products module: grid, search, category filter, image carousel
- Client-side TTL caching strategy (5-minute cache)
- Performance: React.memo, useCallback, useMemo optimizations
- TypeScript strict mode, error boundaries, 404/500 pages
- Comprehensive error handling and loading states
- Full documentation and production checklist"
```

## Step 4: Add Remote Repository

Replace `YOUR_USERNAME` with your GitHub username:

```bash
git remote add origin https://github.com/YOUR_USERNAME/dummyjson-admin.git
```

Verify remote is added:
```bash
git remote -v
```

## Step 5: Rename Branch to Main

```bash
git branch -M main
```

## Step 6: Push to GitHub

```bash
git push -u origin main
```

This will push all commits to GitHub and set `main` as the default branch.

## Step 7: Verify on GitHub

1. Go to https://github.com/YOUR_USERNAME/dummyjson-admin
2. Verify all files are present
3. Verify README.md displays correctly
4. Verify commit history shows your initial commit

## Step 8: Add GitHub Topics (Optional)

On GitHub repository page:
1. Click "Settings" → "General"
2. Scroll to "Topics"
3. Add relevant topics:
   - `nextjs`
   - `typescript`
   - `react`
   - `material-ui`
   - `zustand`
   - `admin-dashboard`
   - `dummyjson`

## Step 9: Enable GitHub Pages (Optional)

If you want to host documentation:
1. Go to Settings → Pages
2. Select "Deploy from a branch"
3. Select `main` branch and `/root` folder
4. Save

## Step 10: Add GitHub Actions (Optional)

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [18.x, 20.x]

    steps:
      - uses: actions/checkout@v3

      - name: Use Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v3
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Run TypeScript check
        run: npx tsc --noEmit

      - name: Build
        run: npm run build
```

## Troubleshooting

### "fatal: not a git repository"
```bash
git init
```

### "fatal: remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/dummyjson-admin.git
```

### "Permission denied (publickey)"
Set up SSH keys:
```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
# Add the public key to GitHub Settings → SSH and GPG keys
```

Or use HTTPS with personal access token:
```bash
git remote set-url origin https://YOUR_USERNAME:YOUR_TOKEN@github.com/YOUR_USERNAME/dummyjson-admin.git
```

### "Updates were rejected because the tip of your current branch is behind"
```bash
git pull origin main --rebase
git push -u origin main
```

## Deployment Options

### Option 1: Vercel (Recommended for Next.js)

1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Click "New Project"
4. Select your `dummyjson-admin` repository
5. Configure environment variables:
   - `NEXTAUTH_URL`: Your Vercel deployment URL
   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
6. Click "Deploy"

### Option 2: Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click "New site from Git"
3. Select GitHub and authorize
4. Select your `dummyjson-admin` repository
5. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
6. Add environment variables
7. Click "Deploy"

### Option 3: Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t dummyjson-admin .
docker run -p 3000:3000 -e NEXTAUTH_URL=http://localhost:3000 -e NEXTAUTH_SECRET=your-secret dummyjson-admin
```

## Continuous Integration

### GitHub Actions

The CI workflow will:
- Run on every push to `main` and pull requests
- Test with Node.js 18 and 20
- Run ESLint
- Run TypeScript check
- Build the project

### Pre-commit Hooks (Optional)

Install Husky:
```bash
npm install husky --save-dev
npx husky install
npx husky add .husky/pre-commit "npm run lint"
```

## Maintenance

### Regular Updates

```bash
# Check for outdated packages
npm outdated

# Update packages
npm update

# Update to latest major versions (be careful)
npm install -g npm-check-updates
ncu -u
npm install
```

### Monitoring

- Monitor GitHub Issues for bug reports
- Check GitHub Discussions for feature requests
- Review pull requests promptly
- Keep dependencies up to date

## Security

### Secrets Management

Never commit:
- `.env.local` (add to `.gitignore`)
- API keys or tokens
- Database credentials
- Private keys

Use GitHub Secrets for CI/CD:
1. Go to Settings → Secrets and variables → Actions
2. Click "New repository secret"
3. Add `NEXTAUTH_SECRET` and other sensitive values

### Dependabot

Enable automatic dependency updates:
1. Go to Settings → Code security and analysis
2. Enable "Dependabot alerts"
3. Enable "Dependabot security updates"

## License

This project uses MIT License. Make sure `LICENSE` file is present in repository.

---

**Your repository is now ready for collaboration and deployment!**
