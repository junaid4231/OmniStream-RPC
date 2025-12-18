import React from 'react';

export default function MessageList({ messages }) {
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.headerIconWrapper}>
            <span style={styles.headerIcon}>⚡</span>
          </div>
          <div>
            <h2 style={styles.title}>Message History</h2>
            <div style={styles.titleSubtext}>Translation log</div>
          </div>
        </div>
        {messages.length > 0 && (
          <div style={styles.messageCount}>
            <span style={styles.countNumber}>{messages.length}</span>
            <span style={styles.countLabel}>{messages.length === 1 ? 'Message' : 'Messages'}</span>
          </div>
        )}
      </div>
      <div style={styles.messagesContainer}>
        {messages.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIconWrapper}>
              <div style={styles.emptyIcon}>⟳</div>
            </div>
            <div style={styles.emptyText}>No messages yet</div>
            <div style={styles.emptySubtext}>Send a message to begin translation</div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={msg.id} style={{
              ...styles.message,
              animation: `slideIn 0.4s ease-out ${index * 0.1}s both`,
            }}>
              <div style={styles.messageHeader}>
                <div style={styles.userInfo}>
                  <div style={styles.userIconWrapper}>
                    <span style={styles.userIcon}>→</span>
                  </div>
                  <span style={styles.userId}>{msg.userId}</span>
                </div>
                <div style={styles.timestamp}>
                  <span style={styles.timeIcon}>⏱</span>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </div>
              </div>
              
              {msg.type === 'text' ? (
                <div style={styles.textMessage}>
                  <div style={styles.original}>
                    <div style={styles.messageLabel}>
                      <span style={styles.labelBadge}>SOURCE</span>
                      <span style={styles.languageCode}>{msg.sourceLanguage.toUpperCase()}</span>
                    </div>
                    <div style={styles.messageText}>{msg.originalText}</div>
                  </div>
                  <div style={styles.arrowContainer}>
                    <div style={styles.arrowLine}></div>
                    <div style={styles.arrow}>↓</div>
                    <div style={styles.arrowLine}></div>
                  </div>
                  <div style={styles.translated}>
                    <div style={styles.messageLabel}>
                      <span style={styles.labelBadge}>TRANSLATED</span>
                      <span style={styles.languageCode}>{msg.targetLanguage.toUpperCase()}</span>
                    </div>
                    <div style={styles.messageText}>{msg.translatedText}</div>
                  </div>
                  {msg.grpcMetrics && (
                    <div style={styles.metrics}>
                      <div style={styles.metricItem}>
                        <span style={styles.metricIcon}>⚡</span>
                        <span style={styles.metricValue}>{msg.grpcMetrics.responseTime}ms</span>
                      </div>
                      <div style={styles.metricDivider}></div>
                      <div style={styles.metricItem}>
                        <span style={styles.metricIcon}>📦</span>
                        <span style={styles.metricValue}>{msg.grpcMetrics.responseSize} bytes</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={styles.audioMessage}>
                  <div style={styles.audioInfo}>
                    <div style={styles.audioHeader}>
                      <div style={styles.audioIconWrapper}>
                        <span style={styles.audioIcon}>♪</span>
                      </div>
                      <div>
                        <div style={styles.audioTitle}>Audio Message</div>
                        <div style={styles.audioSubtitle}>Processed via gRPC</div>
                      </div>
                    </div>
                    <div style={styles.audioDetails}>
                      <div style={styles.audioDetailItem}>
                        <span style={styles.detailLabel}>Original Size:</span>
                        <span style={styles.detailValue}>{(msg.originalAudioSize / 1024).toFixed(2)} KB</span>
                      </div>
                      <div style={styles.audioDetailItem}>
                        <span style={styles.detailLabel}>Translated Size:</span>
                        <span style={styles.detailValue}>{(msg.translatedAudioSize / 1024).toFixed(2)} KB</span>
                      </div>
                      <div style={styles.audioDetailItem}>
                        <span style={styles.detailLabel}>Language Path:</span>
                        <span style={styles.detailValue}>{msg.sourceLanguage.toUpperCase()} → {msg.targetLanguage.toUpperCase()}</span>
                      </div>
                    </div>
                    {msg.grpcMetrics && (
                      <div style={styles.metrics}>
                        <div style={styles.metricItem}>
                          <span style={styles.metricIcon}>⚡</span>
                          <span style={styles.metricValue}>{msg.grpcMetrics.responseTime}ms</span>
                        </div>
                        <div style={styles.metricDivider}></div>
                        <div style={styles.metricItem}>
                          <span style={styles.metricIcon}>📦</span>
                          <span style={styles.metricValue}>{msg.grpcMetrics.responseSize} bytes</span>
                        </div>
                      </div>
                    )}
                  </div>
                  {msg.translatedAudioData && (
                    <div style={styles.audioPlayerContainer}>
                      <audio controls style={styles.audioPlayer}>
                        <source 
                          src={`data:audio/wav;base64,${msg.translatedAudioData}`} 
                          type="audio/wav" 
                        />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    marginTop: '30px',
    padding: '32px',
    background: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '24px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    maxHeight: '700px',
    overflowY: 'auto',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '28px',
    paddingBottom: '20px',
    borderBottom: '2px solid rgba(0, 212, 255, 0.2)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  headerIconWrapper: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(168, 85, 247, 0.2))',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    fontSize: '1.8em',
    background: 'linear-gradient(135deg, #00d4ff, #a855f7)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  title: {
    color: '#ffffff',
    fontSize: '1.8em',
    fontWeight: '800',
    letterSpacing: '-0.02em',
    margin: 0,
    marginBottom: '4px',
  },
  titleSubtext: {
    fontSize: '0.85em',
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '400',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  messageCount: {
    padding: '12px 20px',
    background: 'rgba(0, 212, 255, 0.1)',
    borderRadius: '12px',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  countNumber: {
    fontSize: '1.8em',
    fontWeight: '800',
    color: '#00d4ff',
    lineHeight: 1,
  },
  countLabel: {
    fontSize: '0.75em',
    color: 'rgba(255, 255, 255, 0.6)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    fontWeight: '600',
  },
  messagesContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  empty: {
    textAlign: 'center',
    padding: '80px 20px',
  },
  emptyIconWrapper: {
    width: '80px',
    height: '80px',
    margin: '0 auto 24px',
    borderRadius: '20px',
    background: 'rgba(0, 212, 255, 0.1)',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    fontSize: '2.5em',
    color: '#00d4ff',
    animation: 'spin 3s linear infinite',
  },
  emptyText: {
    fontSize: '1.3em',
    fontWeight: '700',
    marginBottom: '8px',
    color: '#ffffff',
    letterSpacing: '0.05em',
  },
  emptySubtext: {
    fontSize: '0.95em',
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '400',
  },
  message: {
    padding: '24px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '16px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
    transition: 'all 0.3s ease',
  },
  messageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '1px solid rgba(0, 212, 255, 0.1)',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  userIconWrapper: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'rgba(0, 212, 255, 0.1)',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userIcon: {
    fontSize: '1em',
    color: '#00d4ff',
    fontWeight: 'bold',
  },
  userId: {
    fontWeight: '700',
    color: '#00d4ff',
    fontSize: '14px',
    letterSpacing: '0.05em',
  },
  timestamp: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '13px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontWeight: '500',
  },
  timeIcon: {
    fontSize: '0.9em',
  },
  textMessage: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  original: {
    padding: '20px',
    background: 'rgba(0, 212, 255, 0.08)',
    borderRadius: '12px',
    border: '1px solid rgba(0, 212, 255, 0.3)',
  },
  translated: {
    padding: '20px',
    background: 'rgba(168, 85, 247, 0.08)',
    borderRadius: '12px',
    border: '1px solid rgba(168, 85, 247, 0.3)',
  },
  arrowContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: '8px 0',
  },
  arrowLine: {
    flex: 1,
    height: '2px',
    background: 'linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.5), transparent)',
  },
  arrow: {
    textAlign: 'center',
    fontSize: '1.5em',
    color: '#00d4ff',
    fontWeight: 'bold',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'rgba(0, 212, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(0, 212, 255, 0.3)',
  },
  messageLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '12px',
  },
  labelBadge: {
    padding: '4px 10px',
    background: 'rgba(0, 212, 255, 0.2)',
    color: '#00d4ff',
    borderRadius: '6px',
    fontSize: '0.7em',
    fontWeight: '700',
    letterSpacing: '0.1em',
    border: '1px solid rgba(0, 212, 255, 0.3)',
  },
  languageCode: {
    fontSize: '0.85em',
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '600',
    letterSpacing: '0.1em',
  },
  messageText: {
    fontSize: '1.1em',
    lineHeight: '1.6',
    color: '#ffffff',
    fontWeight: '400',
  },
  audioMessage: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  audioInfo: {
    padding: '20px',
    background: 'rgba(168, 85, 247, 0.08)',
    borderRadius: '12px',
    border: '1px solid rgba(168, 85, 247, 0.3)',
  },
  audioHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  audioIconWrapper: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: 'rgba(168, 85, 247, 0.2)',
    border: '1px solid rgba(168, 85, 247, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioIcon: {
    fontSize: '1.5em',
    color: '#a855f7',
  },
  audioTitle: {
    fontSize: '1.1em',
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: '4px',
  },
  audioSubtitle: {
    fontSize: '0.85em',
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '400',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  audioDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  audioDetailItem: {
    fontSize: '14px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
  detailLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '500',
  },
  detailValue: {
    color: '#ffffff',
    fontWeight: '700',
  },
  audioPlayerContainer: {
    marginTop: '12px',
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '12px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
  },
  audioPlayer: {
    width: '100%',
    height: '40px',
    filter: 'invert(1) hue-rotate(180deg)',
  },
  metrics: {
    marginTop: '16px',
    padding: '12px 16px',
    background: 'rgba(0, 0, 0, 0.2)',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
  },
  metricItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  metricIcon: {
    fontSize: '1.1em',
    color: '#00d4ff',
  },
  metricValue: {
    fontSize: '13px',
    color: '#ffffff',
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  metricDivider: {
    width: '1px',
    height: '20px',
    background: 'rgba(0, 212, 255, 0.3)',
  },
};

