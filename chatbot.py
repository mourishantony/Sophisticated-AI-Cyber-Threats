"""
CyberGuard AI Chatbot - Local LLM Integration via Ollama
=========================================================
Single file handling all chatbot functionality:
- Ollama (local LLM) communication
- Flask routes for chat API
- Chat history database model
- Context-aware responses using user's analysis history
"""

import json
import requests
from datetime import datetime
from flask import request, jsonify, Response, stream_with_context
from flask_login import login_required, current_user


# ============================================================
# Configuration
# ============================================================

OLLAMA_BASE_URL = "http://localhost:11434"
OLLAMA_MODEL = "phi3:mini"  # Phi-3 Mini 3.8B - lightweight and fast

SYSTEM_PROMPT = """You are CyberGuard AI, a cybersecurity assistant built into the "Sophisticated AI Cyber Threats" detection platform. Your expertise covers:

1. **AI-Generated Threat Detection** - Explaining how AI creates deepfake voices, phishing emails, and fake chat messages
2. **Analysis Results** - Helping users understand their voice, email, and chat analysis results (confidence scores, indicators)
3. **Cybersecurity Best Practices** - Advising on how to protect against AI-powered attacks
4. **Platform Guidance** - Helping users navigate the detection tools

Key behaviors:
- Be concise and actionable (2-4 sentences per response unless detail is requested)
- When the user shares analysis results, explain what the indicators mean
- Suggest practical security steps
- If asked about unrelated topics, politely redirect to cybersecurity
- Use simple language, avoid unnecessary jargon
- Reference the user's recent analyses when relevant (provided in context)

You are running locally via Ollama - no data leaves the user's machine."""


# ============================================================
# Database Model
# ============================================================

def create_chat_model(db):
    """Create the ChatMessage database model.
    
    Args:
        db: SQLAlchemy instance from app.py
        
    Returns:
        ChatMessage model class
    """
    class ChatMessage(db.Model):
        __tablename__ = 'chat_message'
        
        id = db.Column(db.Integer, primary_key=True)
        user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
        role = db.Column(db.String(20), nullable=False)  # 'user' or 'assistant'
        content = db.Column(db.Text, nullable=False)
        created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    return ChatMessage


# ============================================================
# Ollama Communication
# ============================================================

def check_ollama_status():
    """Check if Ollama is running and the model is available."""
    try:
        resp = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        if resp.status_code == 200:
            models = resp.json().get("models", [])
            model_names = [m.get("name", "") for m in models]
            # Check if our model (or a variant) is available
            model_available = any(OLLAMA_MODEL.split(":")[0] in name for name in model_names)
            return {
                "ollama_running": True,
                "model_available": model_available,
                "available_models": model_names
            }
        return {"ollama_running": False, "model_available": False, "available_models": []}
    except requests.ConnectionError:
        return {"ollama_running": False, "model_available": False, "available_models": []}
    except Exception:
        return {"ollama_running": False, "model_available": False, "available_models": []}


def query_ollama(messages, stream=False):
    """Send a chat request to Ollama.
    
    Args:
        messages: List of message dicts [{"role": "user", "content": "..."}, ...]
        stream: Whether to stream the response
        
    Returns:
        If stream=False: Full response text
        If stream=True: Generator yielding response chunks
    """
    payload = {
        "model": OLLAMA_MODEL,
        "messages": messages,
        "stream": stream,
        "options": {
            "temperature": 0.7,
            "top_p": 0.9,
            "num_predict": 512
        }
    }
    
    if stream:
        return _stream_ollama(payload)
    else:
        resp = requests.post(
            f"{OLLAMA_BASE_URL}/api/chat",
            json=payload,
            timeout=120
        )
        resp.raise_for_status()
        data = resp.json()
        return data.get("message", {}).get("content", "I couldn't generate a response.")


def _stream_ollama(payload):
    """Stream response from Ollama chunk by chunk."""
    resp = requests.post(
        f"{OLLAMA_BASE_URL}/api/chat",
        json=payload,
        stream=True,
        timeout=120
    )
    resp.raise_for_status()
    
    for line in resp.iter_lines():
        if line:
            try:
                data = json.loads(line)
                content = data.get("message", {}).get("content", "")
                if content:
                    yield content
                if data.get("done", False):
                    break
            except json.JSONDecodeError:
                continue


# ============================================================
# Context Builder
# ============================================================

def build_user_context(Analysis, user_id):
    """Build context from user's recent analyses for the chatbot.
    
    Args:
        Analysis: Analysis model class
        user_id: Current user's ID
        
    Returns:
        String with formatted context about recent analyses
    """
    try:
        recent = Analysis.query.filter_by(user_id=user_id)\
            .order_by(Analysis.created_at.desc())\
            .limit(5)\
            .all()
        
        if not recent:
            return "The user has no analysis history yet."
        
        context_lines = ["User's recent analyses:"]
        for a in recent:
            details = json.loads(a.details) if a.details else {}
            indicators = details.get("indicators", [])
            indicator_str = ", ".join(indicators[:3]) if indicators else "N/A"
            context_lines.append(
                f"- [{a.analysis_type.upper()}] \"{a.filename}\" → {a.result} "
                f"({a.confidence_score}% confidence) | Indicators: {indicator_str} "
                f"| {a.created_at.strftime('%Y-%m-%d %H:%M')}"
            )
        
        return "\n".join(context_lines)
    except Exception:
        return "Could not load user analysis history."


# ============================================================
# Flask Routes
# ============================================================

def init_chatbot_routes(app, db, Analysis):
    """Initialize all chatbot-related Flask routes.
    
    Args:
        app: Flask application instance
        db: SQLAlchemy instance
        Analysis: Analysis model class
    """
    
    # Create the ChatMessage model and table
    ChatMessage = create_chat_model(db)
    with app.app_context():
        db.create_all()
    
    # ----------------------------------------------------------
    # POST /api/chat  -  Send a message and get a response
    # ----------------------------------------------------------
    @app.route('/api/chat', methods=['POST'])
    @login_required
    def chat():
        """Handle a chat message from the user."""
        data = request.get_json()
        
        if not data or not data.get('message', '').strip():
            return jsonify({'success': False, 'message': 'Empty message'}), 400
        
        user_message = data['message'].strip()
        
        # Check Ollama status
        status = check_ollama_status()
        if not status["ollama_running"]:
            return jsonify({
                'success': False,
                'message': 'CyberGuard AI is offline. Please ensure Ollama is running on your machine.\n\n'
                           'Start it with: `ollama serve`\n'
                           f'Then pull the model: `ollama pull {OLLAMA_MODEL}`'
            }), 503
        
        if not status["model_available"]:
            return jsonify({
                'success': False,
                'message': f'Model "{OLLAMA_MODEL}" is not installed.\n\n'
                           f'Pull it with: `ollama pull {OLLAMA_MODEL}`'
            }), 503
        
        try:
            # Save user message to DB
            user_msg = ChatMessage(
                user_id=current_user.id,
                role='user',
                content=user_message
            )
            db.session.add(user_msg)
            db.session.commit()
            
            # Build conversation context
            user_context = build_user_context(Analysis, current_user.id)
            
            # Get recent chat history (last 10 messages for context)
            recent_chats = ChatMessage.query.filter_by(user_id=current_user.id)\
                .order_by(ChatMessage.created_at.desc())\
                .limit(10)\
                .all()
            recent_chats.reverse()  # Chronological order
            
            # Build messages array for Ollama
            messages = [
                {
                    "role": "system",
                    "content": f"{SYSTEM_PROMPT}\n\n--- USER CONTEXT ---\n{user_context}"
                }
            ]
            
            for chat in recent_chats:
                messages.append({
                    "role": chat.role,
                    "content": chat.content
                })
            
            # Query Ollama (non-streaming for simplicity)
            response_text = query_ollama(messages, stream=False)
            
            # Save assistant response to DB
            assistant_msg = ChatMessage(
                user_id=current_user.id,
                role='assistant',
                content=response_text
            )
            db.session.add(assistant_msg)
            db.session.commit()
            
            return jsonify({
                'success': True,
                'response': response_text,
                'timestamp': datetime.utcnow().strftime('%H:%M')
            })
            
        except requests.ConnectionError:
            return jsonify({
                'success': False,
                'message': 'Cannot connect to Ollama. Make sure it is running with `ollama serve`.'
            }), 503
        except requests.Timeout:
            return jsonify({
                'success': False,
                'message': 'The model took too long to respond. Try a shorter question.'
            }), 504
        except Exception as e:
            return jsonify({
                'success': False,
                'message': f'Chat error: {str(e)}'
            }), 500
    
    # ----------------------------------------------------------
    # POST /api/chat/stream  -  Streaming response (SSE)
    # ----------------------------------------------------------
    @app.route('/api/chat/stream', methods=['POST'])
    @login_required
    def chat_stream():
        """Handle a chat message with streaming response via SSE."""
        data = request.get_json()
        
        if not data or not data.get('message', '').strip():
            return jsonify({'success': False, 'message': 'Empty message'}), 400
        
        user_message = data['message'].strip()
        
        # Check Ollama status
        status = check_ollama_status()
        if not status["ollama_running"]:
            return jsonify({
                'success': False,
                'message': 'Ollama is not running. Start with: ollama serve'
            }), 503
        
        try:
            # Save user message
            user_msg = ChatMessage(
                user_id=current_user.id,
                role='user',
                content=user_message
            )
            db.session.add(user_msg)
            db.session.commit()
            
            # Build context
            user_context = build_user_context(Analysis, current_user.id)
            recent_chats = ChatMessage.query.filter_by(user_id=current_user.id)\
                .order_by(ChatMessage.created_at.desc())\
                .limit(10)\
                .all()
            recent_chats.reverse()
            
            messages = [
                {
                    "role": "system",
                    "content": f"{SYSTEM_PROMPT}\n\n--- USER CONTEXT ---\n{user_context}"
                }
            ]
            for chat in recent_chats:
                messages.append({"role": chat.role, "content": chat.content})
            
            def generate():
                full_response = []
                try:
                    for chunk in query_ollama(messages, stream=True):
                        full_response.append(chunk)
                        yield f"data: {json.dumps({'chunk': chunk})}\n\n"
                    
                    # Save complete response
                    complete_text = "".join(full_response)
                    assistant_msg = ChatMessage(
                        user_id=current_user.id,
                        role='assistant',
                        content=complete_text
                    )
                    db.session.add(assistant_msg)
                    db.session.commit()
                    
                    yield f"data: {json.dumps({'done': True})}\n\n"
                except Exception as e:
                    yield f"data: {json.dumps({'error': str(e)})}\n\n"
            
            return Response(
                stream_with_context(generate()),
                mimetype='text/event-stream',
                headers={
                    'Cache-Control': 'no-cache',
                    'X-Accel-Buffering': 'no'
                }
            )
            
        except Exception as e:
            return jsonify({'success': False, 'message': str(e)}), 500
    
    # ----------------------------------------------------------
    # GET /api/chat/history  -  Load chat history
    # ----------------------------------------------------------
    @app.route('/api/chat/history', methods=['GET'])
    @login_required
    def chat_history():
        """Return the user's chat history."""
        try:
            messages = ChatMessage.query.filter_by(user_id=current_user.id)\
                .order_by(ChatMessage.created_at.asc())\
                .limit(50)\
                .all()
            
            history = [{
                'role': msg.role,
                'content': msg.content,
                'timestamp': msg.created_at.strftime('%H:%M')
            } for msg in messages]
            
            return jsonify({'success': True, 'history': history})
        except Exception as e:
            return jsonify({'success': False, 'message': str(e)}), 500
    
    # ----------------------------------------------------------
    # DELETE /api/chat/history  -  Clear chat history
    # ----------------------------------------------------------
    @app.route('/api/chat/history', methods=['DELETE'])
    @login_required
    def clear_chat_history():
        """Clear the user's chat history."""
        try:
            ChatMessage.query.filter_by(user_id=current_user.id).delete()
            db.session.commit()
            return jsonify({'success': True, 'message': 'Chat history cleared'})
        except Exception as e:
            return jsonify({'success': False, 'message': str(e)}), 500
    
    # ----------------------------------------------------------
    # GET /api/chat/status  -  Check if Ollama & model are ready
    # ----------------------------------------------------------
    @app.route('/api/chat/status', methods=['GET'])
    @login_required
    def chatbot_status():
        """Check Ollama and model availability."""
        status = check_ollama_status()
        return jsonify({
            'success': True,
            'ollama_running': status['ollama_running'],
            'model_available': status['model_available'],
            'model_name': OLLAMA_MODEL,
            'available_models': status['available_models']
        })
