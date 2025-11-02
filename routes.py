from flask import request, jsonify
from flask_login import login_required, current_user
from werkzeug.utils import secure_filename
import os
import json
from ai_detector import AIDetector

def init_routes(app, db, Analysis):
    """Initialize analysis routes"""
    
    detector = AIDetector()
    
    ALLOWED_AUDIO = {'mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac'}
    ALLOWED_TEXT = {'txt', 'eml', 'msg'}
    
    def allowed_file(filename, allowed_extensions):
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions
    
    @app.route('/api/analyze/voice', methods=['POST'])
    @login_required
    def analyze_voice():
        """Analyze voice recording for AI detection"""
        if 'file' not in request.files:
            return jsonify({'success': False, 'message': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'success': False, 'message': 'No file selected'}), 400
        
        if not allowed_file(file.filename, ALLOWED_AUDIO):
            return jsonify({'success': False, 'message': 'Invalid file type. Allowed: mp3, wav, ogg, m4a, flac, aac'}), 400
        
        try:
            # Save file
            import time
            filename = secure_filename(file.filename)
            timestamp = str(int(time.time() * 1000))
            filename = f"{timestamp}_{filename}"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], 'voice', filename)
            file.save(filepath)
            
            # Analyze
            result = detector.detect_voice(filepath)
            
            # Save to database
            analysis = Analysis(
                user_id=current_user.id,
                analysis_type='voice',
                filename=file.filename,
                result=result['result'],
                confidence_score=result['confidence'],
                details=json.dumps(result['details'])
            )
            db.session.add(analysis)
            db.session.commit()
            
            return jsonify({
                'success': True,
                'result': result['result'],
                'confidence': result['confidence'],
                'details': result['details'],
                'analysis_id': analysis.id
            })
            
        except Exception as e:
            return jsonify({'success': False, 'message': f'Analysis failed: {str(e)}'}), 500
    
    @app.route('/api/analyze/email', methods=['POST'])
    @login_required
    def analyze_email():
        """Analyze email content for AI detection"""
        data = request.get_json()
        
        if not data or 'content' not in data:
            return jsonify({'success': False, 'message': 'No content provided'}), 400
        
        email_content = data['content']
        filename = data.get('filename', 'email.txt')
        
        if not email_content.strip():
            return jsonify({'success': False, 'message': 'Email content is empty'}), 400
        
        try:
            # Analyze
            result = detector.detect_email(email_content)
            
            # Save to database
            analysis = Analysis(
                user_id=current_user.id,
                analysis_type='email',
                filename=filename,
                result=result['result'],
                confidence_score=result['confidence'],
                details=json.dumps(result['details'])
            )
            db.session.add(analysis)
            db.session.commit()
            
            return jsonify({
                'success': True,
                'result': result['result'],
                'confidence': result['confidence'],
                'details': result['details'],
                'analysis_id': analysis.id
            })
            
        except Exception as e:
            return jsonify({'success': False, 'message': f'Analysis failed: {str(e)}'}), 500
    
    @app.route('/api/analyze/chat', methods=['POST'])
    @login_required
    def analyze_chat():
        """Analyze chat message for AI detection"""
        data = request.get_json()
        
        if not data or 'content' not in data:
            return jsonify({'success': False, 'message': 'No content provided'}), 400
        
        chat_content = data['content']
        filename = data.get('filename', 'chat.txt')
        
        if not chat_content.strip():
            return jsonify({'success': False, 'message': 'Chat content is empty'}), 400
        
        try:
            # Analyze
            result = detector.detect_chat(chat_content)
            
            # Save to database
            analysis = Analysis(
                user_id=current_user.id,
                analysis_type='chat',
                filename=filename,
                result=result['result'],
                confidence_score=result['confidence'],
                details=json.dumps(result['details'])
            )
            db.session.add(analysis)
            db.session.commit()
            
            return jsonify({
                'success': True,
                'result': result['result'],
                'confidence': result['confidence'],
                'details': result['details'],
                'analysis_id': analysis.id
            })
            
        except Exception as e:
            return jsonify({'success': False, 'message': f'Analysis failed: {str(e)}'}), 500
