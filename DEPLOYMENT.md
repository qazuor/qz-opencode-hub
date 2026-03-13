# Deployment Guide

This guide covers how to deploy QZ OpenCode Remote to make it accessible publicly via a domain/subdomain.

---

## Overview

The system is designed to run locally on your machine, but be accessible remotely via a public domain. This is achieved using **Cloudflare Tunnel**.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Your Local Machine                          │
│                                                                  │
│   ┌─────────┐     ┌─────────┐     ┌─────────────────────┐     │
│   │   CLI    │────▶│  Hub    │────▶│   OpenCode         │     │
│   │ qz-opencode    │ Server  │     │   Servers          │     │
│   │ port:3000 │     │         │     │   port:4100+      │     │
│   └─────────┘     └────┬────┘     └─────────────────────┘     │
│                             │                                    │
│                             ▼                                    │
│                      ┌───────────┐                              │
│                      │   PWA    │                              │
│                      │ port:5173 │                              │
│                      └─────┬─────┘                              │
└────────────────────────────│────────────────────────────────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │ cloudflared   │  ← Tunnel agent
                    │   (Daemon)    │
                    └────────┬───────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Cloudflare                                   │
│                                                                  │
│   opencode.qazuor.com ──────▶ Tunnel ──────▶ Your Machine      │
│   (SSL/TLS)                                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Prerequisites

| Requirement | Description |
|-------------|-------------|
| Cloudflare account | Free tier works |
| Domain registered in Cloudflare | Or use a subdomain |
| cloudflared installed | Tunnel agent |

---

## Step 1: Install cloudflared

### macOS

```bash
# Using Homebrew
brew install cloudflare/cloudflare/cloudflared

# Or download binary
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64 -o cloudflared
chmod +x cloudflared
```

### Linux

```bash
# Debian/Ubuntu
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o cloudflared
chmod +x cloudflared

# Or using apt
sudo apt update
sudo apt install cloudflared
```

### Verify Installation

```bash
cloudflared --version
```

---

## Step 2: Authenticate with Cloudflare

```bash
cloudflared login
```

This will open a browser window. Log in to Cloudflare and select your domain.

The credentials will be stored in `~/.cloudflared/`.

---

## Step 3: Create the Tunnel

```bash
# Create a new tunnel
cloudflared tunnel create qz-opencode-remote

# You will get a tunnel ID like:
# Tunnel created with ID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

Save the tunnel ID - you'll need it.

---

## Step 4: Configure DNS

```bash
# Add a CNAME record pointing to your tunnel
cloudflared tunnel route dns qz-opencode-remote opencode.qazuor.com
```

Or manually in Cloudflare Dashboard:

| Type | Name | Content | Proxy Status |
|------|------|---------|--------------|
| CNAME | opencode | qz-opencode-remote.tunnel.cloud | Proxied |

---

## Step 5: Configure Tunnel Services

Create a config file at `~/.cloudflared/config.yml`:

```yaml
tunnel: qz-opencode-remote
credentials-file: ~/.cloudflared/credentials.json

# Hub Server
- hostname: opencode.qazuor.com
  service: http://localhost:3000
  originRequest:
    noTLSVerify: false

# Alternative: Route specific paths to different services
# PWA at /pwa
# - hostname: opencode.qazuor.com
#   path: pwa
#   service: http://localhost:5173
```

### Alternative: Single Service Mode

If you want the Hub to serve both API and PWA:

```yaml
tunnel: qz-opencode-remote
credentials-file: ~/.cloudflared/credentials.json

- hostname: opencode.qazuor.com
  service: http://localhost:3000
```

Then update the Hub to proxy PWA requests (advanced).

---

## Step 6: Run the Tunnel

### Test Mode (Foreground)

```bash
cloudflared tunnel --config ~/.cloudflared/config.yml run qz-opencode-remote
```

### Production Mode (Background/Daemon)

```bash
# Using systemd (Linux)
sudo cloudflared service install
sudo systemctl start cloudflared
sudo systemctl enable cloudflared

# Using launchd (macOS)
sudo cloudflared service install
sudo launchctl load /Library/LaunchDaemons/com.cloudflare.cloudflared.plist
sudo launchctl start com.cloudflare.cloudflared
```

### Using screen or tmux (Simple)

```bash
# Create a named screen session
screen -S tunnel

# Run cloudflared
cloudflared tunnel --config ~/.cloudflared/config.yml run qz-opencode-remote

# Detach: Ctrl+A, D
# Reattach: screen -r tunnel
```

---

## Step 7: Update Hub Configuration

Edit `packages/hub/src/index.ts` to update CORS:

```typescript
app.use('*', cors({
  origin: ['https://opencode.qazuor.com'],  // Add your domain
  credentials: true,
}));
```

### Environment Variables

Create `.env` file in `packages/hub/`:

```bash
# Hub Server
HUB_PORT=3000
NODE_ENV=production

# Auth (generate secrets!)
AUTH_SECRET=your-super-secret-key-here
SESSION_SECRET=another-secret-key

# Optional: API Keys
# OPENCODE_API_KEY=your-api-key
```

---

## Step 8: Start Services

### Option A: Manual Start

```bash
# Terminal 1: Start Hub
cd packages/hub && npm run dev

# Terminal 2: Start PWA (if separate)
cd packages/pwa && npm run dev

# Terminal 3: Start Tunnel
cloudflared tunnel --config ~/.cloudflared/config.yml run qz-opencode-remote
```

### Option B: Using a Process Manager

#### Using pm2

```bash
# Install pm2
npm install -g pm2

# Create ecosystem file
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'hub',
      cwd: './packages/hub',
      script: 'npm',
      args: 'run dev',
      watch: false,
      env: {
        NODE_ENV: 'production',
        HUB_PORT: 3000
      }
    },
    {
      name: 'pwa',
      cwd: './packages/pwa',
      script: 'npm',
      args: 'run dev',
      watch: false,
      env: {
        NODE_ENV: 'production',
        PORT: 5173
      }
    }
  ]
};
EOF

# Start all services
pm2 start ecosystem.config.js

# Start cloudflared separately
cloudflared tunnel --config ~/.cloudflared/config.yml run qz-opencode-remote
```

---

## Step 9: Verify Everything Works

### Check Tunnel

```bash
# Check tunnel status
cloudflared tunnel info qz-opencode-remote
```

### Test Endpoints

```bash
# Test health endpoint
curl https://opencode.qazuor.com/api/health

# Should return:
# {"success":true,"data":{"status":"ok",...}}
```

### Test PWA

1. Open https://opencode.qazuor.com in browser
2. Should show login page
3. Login with any email/password (MVP)

---

## Security Considerations

### 1. Authentication

The MVP uses simple authentication. For production:

```bash
# Generate secure secrets
openssl rand -base64 32
```

Update `packages/hub/src/routes/auth.ts` to use hashed passwords:

```typescript
// Use bcrypt in production
import bcrypt from 'bcrypt';

const hashPassword = async (password: string) => {
  return bcrypt.hash(password, 10);
};

const verifyPassword = async (password: string, hash: string) => {
  return bcrypt.compare(password, hash);
};
```

### 2. Rate Limiting

Add rate limiting to prevent abuse:

```typescript
import { rateLimit } from 'hono-rate-limiter';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // limit each IP to 100 requests per windowMs
});

app.use('*', limiter);
```

### 3. Firewall Rules

Only allow Cloudflare IPs through firewall:

```bash
# UFW (Ubuntu)
ufw allow from 173.245.48.0/20 to any port 3000
ufw allow from 103.21.244.0/20 to any port 3000
ufw allow from 103.22.200.0/20 to any port 3000
# ... more Cloudflare IP ranges
```

### 4. HTTPS/TLS

Cloudflare provides free SSL/TLS. Ensure it's set to "Full" or "Full (strict)".

---

## Troubleshooting

### Tunnel Not Connecting

```bash
# Check tunnel status
cloudflared tunnel info qz-opencode-remote

# Check logs
cloudflared tunnel --loglevel debug run qz-opencode-remote
```

### CORS Errors

Make sure your domain is in the CORS whitelist:

```typescript
app.use('*', cors({
  origin: ['https://opencode.qazuor.com'],  // Your domain
  credentials: true,
}));
```

### Can't Access Services

```bash
# Verify services are running locally
curl http://localhost:3000/api/health
curl http://localhost:5173

# Check ports are listening
netstat -tlnp | grep 3000
```

### DNS Not Resolving

```bash
# Flush DNS cache
# macOS
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder

# Linux
sudo systemd-resolve --flush-caches
```

---

## Production Checklist

Before going to production:

- [ ] Cloudflare Tunnel configured and running
- [ ] Domain/subdomain pointing to tunnel
- [ ] SSL/TLS enabled (Full or Full strict)
- [ ] Authentication properly secured (hash passwords)
- [ ] Rate limiting enabled
- [ ] Environment variables set (secrets!)
- [ ] Process manager configured (pm2/systemd)
- [ ] Health checks passing
- [ ] Backup of configuration files

---

## Alternative: ngrok (Quick Alternative)

If you want a quick solution without Cloudflare:

```bash
# Install ngrok
brew install ngrok/ngrok/ngrok

# Authenticate
ngrok config add-authtoken YOUR_TOKEN

# Create tunnel
ngrok http 3000 --domain=opencode.your-domain.com
```

Note: ngrok free tier has limitations and random subdomains.

---

## Related Documentation

| Document | Description |
|----------|-------------|
| [Cloudflare Tunnel Docs](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/) | Official tunnel documentation |
| [Cloudflare Zero Trust](https://developers.cloudflare.com/cloudflare-one/) | Advanced configurations |
