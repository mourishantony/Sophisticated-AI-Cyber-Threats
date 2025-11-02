# 🛡️ AI Threat Detector

A sophisticated web application that detects AI-generated content in voice recordings, emails, and chat messages to protect against fraud, hackers, and cyber threats.

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.0.0-green.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## ✨ Features

- 🎤 **Voice Analysis** - Detect AI-generated voice recordings and deepfakes
- 📧 **Email Detection** - Scan emails for AI-generated phishing attempts
- 💬 **Chat Analysis** - Identify AI-generated chat messages and bot conversations
- 🔐 **User Authentication** - Secure signup and login system
- 📊 **Confidence Scoring** - Detailed confidence scores for each analysis
- 📜 **Analysis History** - Complete history of all your detections
- 🎨 **Beautiful UI/UX** - Modern, responsive design with smooth animations
- 🔄 **Real-time Processing** - Instant analysis with live progress indicators

## 🚀 Quick Start

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mourishantony/Sophisticated-AI-Cyber-Threats.git
   cd Sophisticated-AI-Cyber-Threats
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**
   ```bash
   copy .env.example .env
   ```
   
   Edit `.env` file and add your API keys:
   ```env
   SECRET_KEY=your-secret-key-here
   OPENAI_API_KEY=your-openai-api-key
   HUGGINGFACE_API_KEY=your-huggingface-api-key
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Open your browser**
   ```
   http://localhost:5000
   ```

## 🔑 API Keys Setup

This application integrates with AI detection APIs. Here's how to get your API keys:

### OpenAI API (Recommended)
1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key
5. Add to `.env` as `OPENAI_API_KEY`

### Hugging Face API (Alternative)
1. Visit [Hugging Face](https://huggingface.co/)
2. Create an account
3. Go to Settings → Access Tokens
4. Create a new token
5. Add to `.env` as `HUGGINGFACE_API_KEY`

### Other Options
- **GPTZero API** - For text detection
- **Custom ML Models** - Train your own models
- **Azure Cognitive Services** - Microsoft's AI services

## 📁 Project Structure

```
Sophisticated-AI-Cyber-Threats/
├── app.py                  # Main Flask application
├── routes.py              # API routes for analysis
├── ai_detector.py         # AI detection logic
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variables template
├── .gitignore            # Git ignore rules
│
├── templates/            # HTML templates
│   ├── index.html       # Landing page
│   ├── signup.html      # Signup page
│   ├── login.html       # Login page
│   └── dashboard.html   # Main dashboard
│
├── static/              # Static files
│   ├── css/
│   │   └── style.css   # Main stylesheet
│   └── js/
│       ├── script.js   # Landing page scripts
│       ├── auth.js     # Authentication scripts
│       └── dashboard.js # Dashboard functionality
│
└── uploads/             # Uploaded files (auto-created)
    ├── voice/
    ├── email/
    └── chat/
```

## 🎯 Usage

### 1. Create an Account
- Navigate to the signup page
- Enter your username, email, and password
- Click "Create Account"

### 2. Login
- Use your credentials to log in
- You'll be redirected to the dashboard

### 3. Analyze Content

#### Voice Analysis
- Drag and drop an audio file or click to browse
- Supported formats: MP3, WAV, OGG, M4A, FLAC, AAC
- Wait for analysis to complete
- View results with confidence score and indicators

#### Email Analysis
- Paste email content into the text area
- Click "Analyze Email"
- View detailed analysis results

#### Chat Analysis
- Paste chat messages into the text area
- Click "Analyze Chat"
- Review the AI detection results

### 4. View History
- Scroll down to see your recent analyses
- Click on any history card to view full details
- Use the refresh button to update the list

## 🔧 Customization

### Integrate Real AI Detection APIs

The application currently uses simulated results. To integrate real AI detection:

1. **Edit `ai_detector.py`**
2. **Uncomment the API integration templates at the bottom**
3. **Implement your chosen API**

Example for OpenAI:
```python
def detect_with_openai(text):
    import openai
    openai.api_key = os.getenv('OPENAI_API_KEY')
    
    response = openai.ChatCompletion.create(
        model="gpt-4",
        messages=[
            {"role": "system", "content": "You are an AI detection expert."},
            {"role": "user", "content": f"Analyze if this is AI-generated: {text}"}
        ]
    )
    
    return response.choices[0].message.content
```

### Customize UI Colors

Edit `static/css/style.css` and modify the CSS variables:
```css
:root {
    --primary: #6366f1;      /* Change primary color */
    --secondary: #10b981;    /* Change secondary color */
    --danger: #ef4444;       /* Change danger color */
}
```

## 🛠️ Technology Stack

- **Backend**: Flask (Python)
- **Database**: SQLite with Flask-SQLAlchemy
- **Authentication**: Flask-Login + Bcrypt
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **APIs**: OpenAI, Hugging Face (configurable)

## 📊 Database Schema

### Users Table
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email address
- `password` - Hashed password
- `created_at` - Account creation timestamp

### Analysis Table
- `id` - Primary key
- `user_id` - Foreign key to users
- `analysis_type` - Type (voice, email, chat)
- `filename` - Original filename
- `result` - Detection result (AI/Human)
- `confidence_score` - Confidence percentage
- `details` - JSON with detailed analysis
- `created_at` - Analysis timestamp

## 🔒 Security Features

- ✅ Password hashing with Bcrypt
- ✅ Session management with Flask-Login
- ✅ CSRF protection
- ✅ Secure file uploads
- ✅ Input validation
- ✅ SQL injection prevention (SQLAlchemy ORM)

## 🐛 Troubleshooting

### Issue: Port 5000 already in use
```bash
# On Windows PowerShell
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or run on different port
python app.py
# Edit app.py and change: app.run(port=5001)
```

### Issue: Database errors
```bash
# Delete and recreate database
rm ai_detector.db
python app.py  # Will auto-create new database
```

### Issue: API key errors
- Verify your API keys in `.env` file
- Check if `.env` file is in the root directory
- Ensure no extra spaces in the API key values

## 📝 Development

### Run in Development Mode
```bash
set FLASK_ENV=development
python app.py
```

### Run in Production Mode
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Mourish Antony**
- GitHub: [@mourishantony](https://github.com/mourishantony)

## 🙏 Acknowledgments

- OpenAI for API capabilities
- Hugging Face for ML models
- Flask community for excellent documentation
- All contributors and testers

## 📞 Support

If you have any questions or need help, please:
- Open an issue on GitHub
- Contact the developer

---

**⚠️ Disclaimer**: This application is for educational and security awareness purposes. Always use AI detection tools responsibly and in accordance with applicable laws and regulations.

**🌟 If you find this project helpful, please give it a star!**
