# 🚀 Quick Start Guide

## Step 1: Setup Environment

1. Open PowerShell in the project directory
2. Create a virtual environment (recommended):
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```

## Step 2: Configure Environment Variables

1. Copy the example environment file:
   ```powershell
   copy .env.example .env
   ```

2. Edit `.env` file with your favorite editor:
   ```powershell
   notepad .env
   ```

3. Update the following values:
   ```env
   SECRET_KEY=your-super-secret-key-change-this
   OPENAI_API_KEY=sk-your-openai-key-here
   HUGGINGFACE_API_KEY=hf-your-huggingface-token-here
   ```

## Step 3: Run the Application

```powershell
python app.py
```

You should see:
```
* Running on http://0.0.0.0:5000
* Debug mode: on
```

## Step 4: Access the Application

Open your browser and go to: **http://localhost:5000**

## Step 5: Create Your Account

1. Click "Get Started" or "Sign Up"
2. Fill in:
   - Username: Choose a unique username
   - Email: Your email address
   - Password: At least 6 characters
3. Click "Create Account"

## Step 6: Start Detecting AI Threats!

### Test Voice Analysis
- Use the Voice Analysis card
- Drag and drop an audio file (MP3, WAV, etc.)
- Wait for the analysis
- View confidence score and details

### Test Email Analysis
- Use the Email Analysis card
- Paste email content
- Click "Analyze Email"
- Review the results

### Test Chat Analysis
- Use the Chat Analysis card
- Paste chat messages
- Click "Analyze Chat"
- See the detection results

## 📌 Important Notes

### Current Status
The app is currently using **simulated AI detection** results. To integrate real AI detection:

1. Open `ai_detector.py`
2. Scroll to the bottom
3. Uncomment the API integration templates
4. Implement your chosen API (OpenAI, Hugging Face, etc.)

### Getting API Keys

**OpenAI (Recommended for high accuracy):**
- Visit: https://platform.openai.com/api-keys
- Sign up and create an API key
- Note: Paid service with free trial credits

**Hugging Face (Free option):**
- Visit: https://huggingface.co/settings/tokens
- Create an account and generate token
- Free tier available

**GPTZero (Specialized for AI detection):**
- Visit: https://gptzero.me/
- Sign up for API access
- Specialized in detecting AI-generated text

### File Upload Limits

Current settings allow up to 500MB uploads. To change:
- Edit `.env` file
- Modify `MAX_CONTENT_LENGTH` value (in bytes)

### Database

The app uses SQLite by default. The database file (`ai_detector.db`) will be created automatically on first run.

## 🐛 Common Issues

### Issue: Python not found
```powershell
# Install Python 3.8+ from python.org
# Or use Windows Store
```

### Issue: pip not found
```powershell
python -m ensurepip --upgrade
```

### Issue: Port 5000 in use
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

### Issue: Virtual environment activation fails
```powershell
# Enable script execution (run as Administrator)
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## 🎨 Customization Tips

### Change Colors
Edit `static/css/style.css` and modify CSS variables under `:root`

### Change Port
Edit `app.py`, line with `app.run()`, add `port=8080`

### Add More Analysis Types
1. Add new model in `app.py` (Analysis class)
2. Create new route in `routes.py`
3. Add detector method in `ai_detector.py`
4. Update frontend in `dashboard.html`

## 📚 Next Steps

1. ✅ Test all three detection types
2. ✅ Review your analysis history
3. 🔧 Integrate real AI detection APIs
4. 🎨 Customize the UI to match your brand
5. 🚀 Deploy to production (Heroku, AWS, Azure)

## 🆘 Need Help?

- Check the main README.md for detailed documentation
- Review the code comments in each file
- Open an issue on GitHub
- Contact the developer

---

**Happy Detecting! Stay Safe from AI Threats! 🛡️**
