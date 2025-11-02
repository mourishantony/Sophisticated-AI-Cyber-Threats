// Dashboard Scripts - AI Threat Detector
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initVoiceAnalysis();
    initEmailAnalysis();
    initChatAnalysis();
    loadHistory();
    
    // Refresh history button
    document.getElementById('refreshHistory').addEventListener('click', loadHistory);
});

// ============ Voice Analysis ============
function initVoiceAnalysis() {
    const uploadZone = document.getElementById('voiceUpload');
    const fileInput = document.getElementById('voiceFile');
    const resultContainer = document.getElementById('voiceResult');
    
    // Click to upload
    uploadZone.addEventListener('click', () => fileInput.click());
    
    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('drag-over');
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file) {
            handleVoiceUpload(file);
        }
    });
    
    // File input change
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleVoiceUpload(file);
        }
    });
}

async function handleVoiceUpload(file) {
    const uploadZone = document.getElementById('voiceUpload');
    const resultContainer = document.getElementById('voiceResult');
    
    // Validate file type
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/flac', 'audio/aac'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|ogg|m4a|flac|aac)$/i)) {
        alert('Invalid file type. Please upload an audio file.');
        return;
    }
    
    // Show loading state
    uploadZone.innerHTML = `
        <div class="spinner"></div>
        <p class="upload-text">Analyzing audio...</p>
    `;
    
    // Prepare form data
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch('/api/analyze/voice', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayResult(resultContainer, {
                type: 'voice',
                filename: file.name,
                result: data.result,
                confidence: data.confidence,
                details: data.details
            });
            
            // Reset upload zone
            resetUploadZone('voice');
            
            // Reload history
            loadHistory();
        } else {
            alert('Analysis failed: ' + data.message);
            resetUploadZone('voice');
        }
    } catch (error) {
        alert('An error occurred during analysis.');
        resetUploadZone('voice');
    }
}

function resetUploadZone(type) {
    const uploadZone = document.getElementById(`${type}Upload`);
    const icons = {
        voice: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none">
            <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M17 8L12 3L7 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M12 3V15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>`
    };
    
    uploadZone.innerHTML = `
        ${icons[type]}
        <p class="upload-text">Drop audio file here or <span class="upload-link">browse</span></p>
        <p class="upload-hint">Supported: MP3, WAV, OGG, M4A, FLAC, AAC</p>
    `;
}

// ============ Email Analysis ============
function initEmailAnalysis() {
    const analyzeBtn = document.getElementById('analyzeEmail');
    const textarea = document.getElementById('emailText');
    const resultContainer = document.getElementById('emailResult');
    
    analyzeBtn.addEventListener('click', async () => {
        const content = textarea.value.trim();
        
        if (!content) {
            alert('Please enter email content to analyze.');
            return;
        }
        
        // Show loading state
        analyzeBtn.classList.add('loading');
        analyzeBtn.disabled = true;
        
        try {
            const response = await fetch('/api/analyze/email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    content: content,
                    filename: 'Email Analysis'
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                displayResult(resultContainer, {
                    type: 'email',
                    filename: 'Email Analysis',
                    result: data.result,
                    confidence: data.confidence,
                    details: data.details
                });
                
                // Clear textarea
                textarea.value = '';
                
                // Reload history
                loadHistory();
            } else {
                alert('Analysis failed: ' + data.message);
            }
        } catch (error) {
            alert('An error occurred during analysis.');
        } finally {
            analyzeBtn.classList.remove('loading');
            analyzeBtn.disabled = false;
        }
    });
}

// ============ Chat Analysis ============
function initChatAnalysis() {
    const analyzeBtn = document.getElementById('analyzeChat');
    const textarea = document.getElementById('chatText');
    const resultContainer = document.getElementById('chatResult');
    
    analyzeBtn.addEventListener('click', async () => {
        const content = textarea.value.trim();
        
        if (!content) {
            alert('Please enter chat content to analyze.');
            return;
        }
        
        // Show loading state
        analyzeBtn.classList.add('loading');
        analyzeBtn.disabled = true;
        
        try {
            const response = await fetch('/api/analyze/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    content: content,
                    filename: 'Chat Analysis'
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                displayResult(resultContainer, {
                    type: 'chat',
                    filename: 'Chat Analysis',
                    result: data.result,
                    confidence: data.confidence,
                    details: data.details
                });
                
                // Clear textarea
                textarea.value = '';
                
                // Reload history
                loadHistory();
            } else {
                alert('Analysis failed: ' + data.message);
            }
        } catch (error) {
            alert('An error occurred during analysis.');
        } finally {
            analyzeBtn.classList.remove('loading');
            analyzeBtn.disabled = false;
        }
    });
}

// ============ Display Results ============
function displayResult(container, data) {
    const { type, filename, result, confidence, details } = data;
    
    // Show container
    container.style.display = 'block';
    
    // Update result badge
    const badge = container.querySelector('.result-badge');
    badge.textContent = result;
    badge.className = `result-badge ${result.toLowerCase()}`;
    
    // Update filename
    const filenameEl = container.querySelector('.result-filename');
    filenameEl.textContent = filename;
    
    // Update confidence
    const confidenceValue = container.querySelector('.confidence-value');
    confidenceValue.textContent = `${confidence}%`;
    
    // Update confidence bar
    const confidenceFill = container.querySelector('.confidence-fill');
    confidenceFill.style.width = `${confidence}%`;
    
    // Set color based on confidence
    if (confidence >= 80) {
        confidenceFill.className = 'confidence-fill high';
    } else if (confidence >= 60) {
        confidenceFill.className = 'confidence-fill medium';
    } else {
        confidenceFill.className = 'confidence-fill low';
    }
    
    // Update indicators
    const indicatorsList = container.querySelector('.indicators-list');
    indicatorsList.innerHTML = '';
    
    if (details.indicators && Array.isArray(details.indicators)) {
        details.indicators.forEach(indicator => {
            const li = document.createElement('li');
            li.textContent = indicator;
            indicatorsList.appendChild(li);
        });
    }
    
    // Scroll to result
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ============ Load History ============
async function loadHistory() {
    const historyGrid = document.getElementById('historyGrid');
    
    // Show loading
    historyGrid.innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p>Loading history...</p>
        </div>
    `;
    
    try {
        const response = await fetch('/history');
        const data = await response.json();
        
        if (data.success && data.history.length > 0) {
            historyGrid.innerHTML = '';
            
            data.history.slice(0, 9).forEach(item => {
                const card = createHistoryCard(item);
                historyGrid.appendChild(card);
            });
        } else {
            historyGrid.innerHTML = `
                <div class="loading-state">
                    <p>No analysis history yet. Start by analyzing some content!</p>
                </div>
            `;
        }
    } catch (error) {
        historyGrid.innerHTML = `
            <div class="loading-state">
                <p>Failed to load history. Please try again.</p>
            </div>
        `;
    }
}

function createHistoryCard(item) {
    const card = document.createElement('div');
    card.className = 'history-card';
    
    const resultClass = item.result.toLowerCase();
    const confidenceColor = item.confidence >= 80 ? '#10b981' : item.confidence >= 60 ? '#f59e0b' : '#ef4444';
    
    card.innerHTML = `
        <span class="history-type ${item.type}">${item.type}</span>
        <div class="history-filename">${item.filename}</div>
        <div class="history-result">
            <span class="result-badge ${resultClass}">${item.result}</span>
            <span style="font-weight: 700; color: ${confidenceColor};">${item.confidence}%</span>
        </div>
        <div class="history-timestamp">${item.timestamp}</div>
    `;
    
    // Add click handler to show details
    card.addEventListener('click', () => {
        showHistoryDetails(item);
    });
    
    return card;
}

function showHistoryDetails(item) {
    const details = item.details;
    let indicatorsHTML = '';
    
    if (details.indicators && Array.isArray(details.indicators)) {
        indicatorsHTML = details.indicators.map(ind => `<li>${ind}</li>`).join('');
    }
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        padding: 20px;
        animation: fadeIn 0.3s ease;
    `;
    
    modal.innerHTML = `
        <div style="
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            padding: 40px;
            max-width: 600px;
            width: 100%;
            max-height: 80vh;
            overflow-y: auto;
            position: relative;
        ">
            <button onclick="this.closest('div[style*=fixed]').remove()" style="
                position: absolute;
                top: 20px;
                right: 20px;
                background: rgba(255, 255, 255, 0.1);
                border: none;
                color: white;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
            ">×</button>
            
            <h2 style="margin-bottom: 20px; font-size: 28px;">Analysis Details</h2>
            
            <div style="margin-bottom: 20px;">
                <span class="history-type ${item.type}">${item.type}</span>
            </div>
            
            <div style="margin-bottom: 20px;">
                <strong style="color: #cbd5e1;">Filename:</strong><br>
                <span style="color: white;">${item.filename}</span>
            </div>
            
            <div style="margin-bottom: 20px;">
                <strong style="color: #cbd5e1;">Result:</strong><br>
                <span class="result-badge ${item.result.toLowerCase()}">${item.result}</span>
            </div>
            
            <div style="margin-bottom: 20px;">
                <strong style="color: #cbd5e1;">Confidence Score:</strong><br>
                <span style="font-size: 24px; font-weight: 700; color: ${item.confidence >= 80 ? '#10b981' : item.confidence >= 60 ? '#f59e0b' : '#ef4444'};">
                    ${item.confidence}%
                </span>
            </div>
            
            <div style="margin-bottom: 20px;">
                <strong style="color: #cbd5e1;">Timestamp:</strong><br>
                <span style="color: white;">${item.timestamp}</span>
            </div>
            
            ${indicatorsHTML ? `
                <div>
                    <strong style="color: #cbd5e1;">Indicators:</strong>
                    <ul class="indicators-list" style="margin-top: 12px;">
                        ${indicatorsHTML}
                    </ul>
                </div>
            ` : ''}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Utility: Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Add smooth animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
`;
document.head.appendChild(style);
