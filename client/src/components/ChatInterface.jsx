import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../services/api';
import LanguageSelector from './LanguageSelector';
import MessageList from './MessageList';
import PerformancePanel from './PerformancePanel';
import performanceLogger from '../utils/performanceLogger.js';

export default function ChatInterface() {
  const [userId] = useState(() => `user_${Date.now()}`);
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('es');
  const [textInput, setTextInput] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const renderTimerRef = useRef(null);

  // Track component render time
  useEffect(() => {
    renderTimerRef.current = performanceLogger.startTimer(
      `render_ChatInterface_${Date.now()}`,
      'render_ChatInterface'
    );
    
    return () => {
      if (renderTimerRef.current) {
        performanceLogger.endTimer(renderTimerRef.current, {
          component: 'ChatInterface',
        });
      }
    };
  }, []);

  // Load chat history on mount
  useEffect(() => {
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    try {
      const response = await chatAPI.getChatHistory(userId);
      if (response.success) {
        setMessages(response.messages);
      }
    } catch (err) {
      console.error('Error loading chat history:', err);
    }
  };

  const handleSetLanguage = async (userId, language) => {
    const timerId = performanceLogger.startTimer(
      `action_setLanguage_${Date.now()}`,
      'user_action_setLanguage'
    );
    
    try {
      setLoading(true);
      setError(null);
      await chatAPI.setUserLanguage(userId, language);
      
      performanceLogger.endTimer(timerId, {
        action: 'setLanguage',
        language,
        success: true,
      });
      
      alert(`Language set to ${language}`);
    } catch (err) {
      performanceLogger.endTimer(timerId, {
        action: 'setLanguage',
        language,
        success: false,
        error: err.message,
      });
      
      setError(`Failed to set language: ${err.message}`);
      console.error('Error setting language:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendText = async (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;

    const timerId = performanceLogger.startTimer(
      `action_sendText_${Date.now()}`,
      'user_action_sendText'
    );

    try {
      setLoading(true);
      setError(null);
      
      console.log('[Client] Sending text message:', {
        userId,
        text: textInput,
        sourceLanguage,
        targetLanguage
      });
      
      const responseStartTime = performance.now();
      const response = await chatAPI.sendTextMessage(userId, textInput, sourceLanguage, targetLanguage);
      const responseTime = performance.now() - responseStartTime;
      
      if (response.success) {
        const updateStartTime = performance.now();
        setMessages((prev) => [...prev, response.message]);
        setTextInput('');
        const updateTime = performance.now() - updateStartTime;
        
        performanceLogger.logUserInteraction({
          action: 'updateMessages',
          duration: Math.round(updateTime * 100) / 100,
        });
        
        // Reload history to get all messages
        await loadChatHistory();
        
        performanceLogger.endTimer(timerId, {
          action: 'sendText',
          textLength: textInput.length,
          sourceLanguage: sourceLanguage,
          targetLanguage: targetLanguage,
          responseTime: Math.round(responseTime * 100) / 100,
          success: true,
        });
      }
    } catch (err) {
      performanceLogger.endTimer(timerId, {
        action: 'sendText',
        success: false,
        error: err.message,
      });
      
      setError(`Failed to send message: ${err.message}`);
      console.error('Error sending text message:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendAudio = async (e) => {
    e.preventDefault();
    if (!audioFile) {
      alert('Please select an audio file');
      return;
    }

    const timerId = performanceLogger.startTimer(
      `action_sendAudio_${Date.now()}`,
      'user_action_sendAudio'
    );

    try {
      setLoading(true);
      setError(null);
      
      const responseStartTime = performance.now();
      const response = await chatAPI.sendAudioMessage(userId, audioFile, sourceLanguage, targetLanguage);
      const responseTime = performance.now() - responseStartTime;
      
      if (response.success) {
        setMessages((prev) => [...prev, response.message]);
        setAudioFile(null);
        // Reset file input
        const fileInput = document.getElementById('audioFileInput');
        if (fileInput) fileInput.value = '';
        // Reload history
        await loadChatHistory();
        
        performanceLogger.endTimer(timerId, {
          action: 'sendAudio',
          audioSize: audioFile.size,
          sourceLanguage: sourceLanguage,
          targetLanguage: targetLanguage,
          responseTime: Math.round(responseTime * 100) / 100,
          success: true,
        });
      }
    } catch (err) {
      performanceLogger.endTimer(timerId, {
        action: 'sendAudio',
        success: false,
        error: err.message,
      });
      
      setError(`Failed to send audio: ${err.message}`);
      console.error('Error sending audio message:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check if it's an audio file
      if (file.type.startsWith('audio/')) {
        setAudioFile(file);
      } else {
        alert('Please select an audio file');
        e.target.value = '';
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.titleWrapper}>
            <div style={styles.titleIcon}>⚡</div>
            <div>
              <h1 style={styles.title}>Distributed Chat System</h1>
              <div style={styles.titleUnderline}></div>
            </div>
          </div>
          <p style={styles.subtitle}>Advanced Multilingual Communication Platform</p>
          <div style={styles.badgeContainer}>
            <span style={styles.badge}>
              <span style={styles.badgeDot}></span>
              REST API
            </span>
            <span style={styles.badge}>
              <span style={styles.badgeDot}></span>
              gRPC
            </span>
            <span style={styles.badge}>
              <span style={styles.badgeDot}></span>
              Protocol Buffers
            </span>
          </div>
        </div>
      </div>

      <LanguageSelector
        userId={userId}
        sourceLanguage={sourceLanguage}
        targetLanguage={targetLanguage}
        onSourceLanguageChange={setSourceLanguage}
        onTargetLanguageChange={setTargetLanguage}
        onSetLanguage={handleSetLanguage}
        loading={loading}
      />

      {error && (
        <div style={styles.error}>
          <div style={styles.errorIconWrapper}>
            <span style={styles.errorIcon}>⚠</span>
          </div>
          <div style={styles.errorText}>{error}</div>
        </div>
      )}

      <div style={styles.inputSection}>
        <div style={styles.textInputContainer}>
          <div style={styles.inputHeader}>
            <div style={styles.inputLabel}>
              <div style={styles.inputIconWrapper}>
                <span style={styles.inputIcon}>→</span>
              </div>
              <span style={styles.inputLabelText}>Text Message</span>
            </div>
          </div>
          <form onSubmit={handleSendText} style={styles.form}>
            <div style={styles.inputWrapper}>
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Enter your message..."
                style={styles.textInput}
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              style={{
                ...styles.sendButton,
                ...(loading || !textInput.trim() ? styles.sendButtonDisabled : {}),
              }}
              disabled={loading || !textInput.trim()}
            >
              {loading ? (
                <>
                  <span style={styles.buttonSpinner}>⟳</span>
                  <span>Processing</span>
                </>
              ) : (
                <>
                  <span>→</span>
                  <span>Send</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div style={styles.audioInputContainer}>
          <div style={styles.inputHeader}>
            <div style={styles.inputLabel}>
              <div style={styles.inputIconWrapper}>
                <span style={styles.inputIcon}>♪</span>
              </div>
              <span style={styles.inputLabelText}>Audio Message</span>
            </div>
          </div>
          <form onSubmit={handleSendAudio} style={styles.form}>
            <label style={styles.fileInputLabel}>
              <input
                id="audioFileInput"
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                style={styles.fileInput}
                disabled={loading}
              />
              <div style={styles.fileInputContent}>
                <span style={styles.fileInputIcon}>📁</span>
                <span style={styles.fileInputText}>
                  {audioFile ? audioFile.name : 'Select audio file'}
                </span>
                {audioFile && (
                  <span style={styles.fileInputSize}>
                    ({(audioFile.size / 1024).toFixed(2)} KB)
                  </span>
                )}
              </div>
            </label>
            <button
              type="submit"
              style={{
                ...styles.sendButton,
                ...(loading || !audioFile ? styles.sendButtonDisabled : {}),
              }}
              disabled={loading || !audioFile}
            >
              {loading ? (
                <>
                  <span style={styles.buttonSpinner}>⟳</span>
                  <span>Processing</span>
                </>
              ) : (
                <>
                  <span>→</span>
                  <span>Send</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <MessageList messages={messages} />
      
      <PerformancePanel />
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
    padding: '50px 40px',
    background: 'rgba(15, 23, 42, 0.8)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '24px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(0, 212, 255, 0.1) inset',
    position: 'relative',
    overflow: 'hidden',
  },
  headerContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
    position: 'relative',
    zIndex: 1,
  },
  titleWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '10px',
  },
  titleIcon: {
    fontSize: '3.5em',
    background: 'linear-gradient(135deg, #00d4ff 0%, #5b8def 50%, #a855f7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animation: 'pulse 2s infinite',
    filter: 'drop-shadow(0 0 20px rgba(0, 212, 255, 0.5))',
  },
  title: {
    color: '#ffffff',
    fontSize: '3.2em',
    fontWeight: '800',
    letterSpacing: '-0.02em',
    textShadow: '0 0 30px rgba(0, 212, 255, 0.5)',
    margin: 0,
    background: 'linear-gradient(135deg, #ffffff 0%, #00d4ff 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  titleUnderline: {
    width: '100px',
    height: '4px',
    background: 'linear-gradient(90deg, transparent, #00d4ff, transparent)',
    margin: '10px auto 0',
    borderRadius: '2px',
    boxShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: '1.1em',
    fontWeight: '400',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  badgeContainer: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: '20px',
  },
  badge: {
    padding: '8px 18px',
    background: 'rgba(0, 212, 255, 0.1)',
    color: '#00d4ff',
    borderRadius: '12px',
    fontSize: '0.85em',
    fontWeight: '600',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    letterSpacing: '0.05em',
    boxShadow: '0 4px 15px rgba(0, 212, 255, 0.2)',
  },
  badgeDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#00d4ff',
    boxShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
    animation: 'pulse 2s infinite',
  },
  inputSection: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px',
    marginBottom: '30px',
  },
  textInputContainer: {
    padding: '28px',
    background: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '20px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    transition: 'all 0.3s ease',
  },
  audioInputContainer: {
    padding: '28px',
    background: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '20px',
    border: '1px solid rgba(168, 85, 247, 0.2)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    transition: 'all 0.3s ease',
  },
  inputHeader: {
    marginBottom: '20px',
  },
  inputLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: '#ffffff',
  },
  inputIconWrapper: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(168, 85, 247, 0.2))',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputIcon: {
    fontSize: '1.2em',
    color: '#00d4ff',
    fontWeight: 'bold',
  },
  inputLabelText: {
    fontSize: '1em',
    fontWeight: '600',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  form: {
    display: 'flex',
    gap: '12px',
    alignItems: 'stretch',
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
  },
  textInput: {
    width: '100%',
    padding: '16px 20px',
    fontSize: '15px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    borderRadius: '12px',
    outline: 'none',
    color: '#ffffff',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
  },
  fileInput: {
    display: 'none',
  },
  fileInputLabel: {
    flex: 1,
    padding: '16px 20px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '2px dashed rgba(168, 85, 247, 0.4)',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '54px',
  },
  fileInputContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: '#a855f7',
    fontWeight: '500',
  },
  fileInputIcon: {
    fontSize: '1.3em',
  },
  fileInputText: {
    fontSize: '15px',
  },
  fileInputSize: {
    fontSize: '0.85em',
    opacity: 0.7,
  },
  sendButton: {
    padding: '16px 32px',
    fontSize: '15px',
    background: 'linear-gradient(135deg, #00d4ff 0%, #5b8def 100%)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: '700',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 20px rgba(0, 212, 255, 0.4)',
    whiteSpace: 'nowrap',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  sendButtonDisabled: {
    background: 'rgba(255, 255, 255, 0.1)',
    cursor: 'not-allowed',
    boxShadow: 'none',
    opacity: 0.5,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  buttonSpinner: {
    display: 'inline-block',
    animation: 'spin 1s linear infinite',
    fontSize: '1.2em',
  },
  error: {
    padding: '20px 24px',
    background: 'rgba(239, 68, 68, 0.1)',
    color: '#fca5a5',
    borderRadius: '16px',
    marginBottom: '24px',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 4px 20px rgba(239, 68, 68, 0.2)',
    animation: 'shake 0.5s',
    backdropFilter: 'blur(10px)',
  },
  errorIconWrapper: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'rgba(239, 68, 68, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  errorIcon: {
    fontSize: '1.2em',
    color: '#ef4444',
  },
  errorText: {
    flex: 1,
    fontSize: '15px',
    fontWeight: '500',
  },
};

