# 🚀 Deployment Guide

## Local Development Setup

### 1. Install Python Dependencies

```powershell
# Make sure you're in the project directory
cd c:\Users\mourish\Desktop\Projects\Sophisticated-AI-Cyber-Threats

# Install all required packages
pip install -r requirements.txt
```

### 2. Configure Environment

Edit the `.env` file with your settings:
```env
SECRET_KEY=change-this-to-a-random-secret-key
OPENAI_API_KEY=your-api-key-here
HUGGINGFACE_API_KEY=your-token-here
```

### 3. Run Locally

```powershell
python app.py
```

Visit: http://localhost:5000

---

## 🌐 Production Deployment

### Option 1: Heroku (Easiest)

**Step 1: Install Heroku CLI**
- Download from: https://devcenter.heroku.com/articles/heroku-cli

**Step 2: Login to Heroku**
```bash
heroku login
```

**Step 3: Create Heroku App**
```bash
heroku create your-app-name
```

**Step 4: Add Procfile**
Create `Procfile` in project root:
```
web: gunicorn app:app
```

**Step 5: Set Environment Variables**
```bash
heroku config:set SECRET_KEY=your-secret-key
heroku config:set OPENAI_API_KEY=your-api-key
heroku config:set HUGGINGFACE_API_KEY=your-token
```

**Step 6: Deploy**
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

**Step 7: Open App**
```bash
heroku open
```

---

### Option 2: AWS EC2

**Step 1: Launch EC2 Instance**
- Ubuntu Server 22.04 LTS
- t2.micro (free tier)
- Configure security group: Allow HTTP (80), HTTPS (443), SSH (22)

**Step 2: Connect to Instance**
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

**Step 3: Install Dependencies**
```bash
sudo apt update
sudo apt install python3-pip python3-venv nginx -y
```

**Step 4: Clone and Setup**
```bash
git clone https://github.com/yourusername/Sophisticated-AI-Cyber-Threats.git
cd Sophisticated-AI-Cyber-Threats
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Step 5: Configure Environment**
```bash
nano .env
# Add your API keys
```

**Step 6: Setup Nginx**
Create `/etc/nginx/sites-available/aidetector`:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/aidetector /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**Step 7: Setup Systemd Service**
Create `/etc/systemd/system/aidetector.service`:
```ini
[Unit]
Description=AI Threat Detector
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/Sophisticated-AI-Cyber-Threats
Environment="PATH=/home/ubuntu/Sophisticated-AI-Cyber-Threats/venv/bin"
ExecStart=/home/ubuntu/Sophisticated-AI-Cyber-Threats/venv/bin/gunicorn -w 4 -b 127.0.0.1:5000 app:app

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable aidetector
sudo systemctl start aidetector
```

---

### Option 3: DigitalOcean App Platform

**Step 1: Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/repo.git
git push -u origin main
```

**Step 2: Create App on DigitalOcean**
1. Go to https://cloud.digitalocean.com/apps
2. Click "Create App"
3. Connect your GitHub repository
4. Configure:
   - Type: Web Service
   - Build Command: `pip install -r requirements.txt`
   - Run Command: `gunicorn -w 4 -b 0.0.0.0:8080 app:app`

**Step 3: Add Environment Variables**
In App settings, add:
- `SECRET_KEY`
- `OPENAI_API_KEY`
- `HUGGINGFACE_API_KEY`

**Step 4: Deploy**
Click "Deploy" and wait for build to complete.

---

### Option 4: Azure App Service

**Step 1: Install Azure CLI**
```bash
az login
```

**Step 2: Create Resource Group**
```bash
az group create --name aidetector-rg --location eastus
```

**Step 3: Create App Service Plan**
```bash
az appservice plan create --name aidetector-plan --resource-group aidetector-rg --sku B1 --is-linux
```

**Step 4: Create Web App**
```bash
az webapp create --resource-group aidetector-rg --plan aidetector-plan --name your-unique-app-name --runtime "PYTHON|3.11"
```

**Step 5: Configure Environment**
```bash
az webapp config appsettings set --resource-group aidetector-rg --name your-unique-app-name --settings SECRET_KEY=your-secret OPENAI_API_KEY=your-key
```

**Step 6: Deploy**
```bash
az webapp up --resource-group aidetector-rg --name your-unique-app-name
```

---

## 🔒 Production Security Checklist

### Before Deploying:

- [ ] Change `SECRET_KEY` to a strong random value
- [ ] Set `FLASK_ENV=production` (or remove it)
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS (SSL certificate)
- [ ] Configure proper CORS settings
- [ ] Set up database backups
- [ ] Enable error logging
- [ ] Set up monitoring (e.g., Sentry)
- [ ] Configure rate limiting
- [ ] Review file upload size limits
- [ ] Enable firewall rules
- [ ] Use strong passwords in production DB

### Generate Strong SECRET_KEY:
```python
import secrets
print(secrets.token_hex(32))
```

---

## 📊 Production Database

### Switch to PostgreSQL (Recommended)

**Step 1: Install psycopg2**
```bash
pip install psycopg2-binary
```

**Step 2: Update .env**
```env
DATABASE_URL=postgresql://username:password@localhost/dbname
```

**Step 3: Update app.py**
The app will automatically use `DATABASE_URL` from environment.

---

## 🔍 Monitoring & Logs

### Setup Error Tracking with Sentry

**Step 1: Install Sentry**
```bash
pip install sentry-sdk[flask]
```

**Step 2: Initialize in app.py**
```python
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(
    dsn="your-sentry-dsn",
    integrations=[FlaskIntegration()],
    traces_sample_rate=1.0
)
```

---

## 📈 Performance Optimization

### Enable Caching
```bash
pip install Flask-Caching
```

### Use CDN for Static Files
- Upload CSS/JS to CloudFlare, AWS CloudFront, or similar
- Update HTML to use CDN URLs

### Database Optimization
- Add indexes on frequently queried columns
- Use connection pooling
- Enable query caching

---

## 🔄 CI/CD Setup

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "your-app-name"
          heroku_email: "your-email@example.com"
```

---

## 🧪 Testing Before Deploy

```bash
# Test authentication
# Test file uploads
# Test all three detection types
# Test history loading
# Test on different browsers
# Test mobile responsiveness
# Load test with multiple users
```

---

## 📞 Support

If you encounter issues during deployment:
1. Check application logs
2. Verify environment variables
3. Ensure all dependencies are installed
4. Check firewall/security group settings
5. Review error messages carefully

---

## 🎉 Post-Deployment

After successful deployment:
1. ✅ Test all features in production
2. ✅ Set up monitoring and alerts
3. ✅ Configure backups
4. ✅ Add custom domain
5. ✅ Enable HTTPS
6. ✅ Share with users!

**Your AI Threat Detector is now live! 🚀**
