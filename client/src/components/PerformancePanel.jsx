import React, { useState, useEffect } from 'react';
import performanceLogger from '../utils/performanceLogger.js';

export default function PerformancePanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    if (isOpen) {
      updateMetrics();
      const interval = setInterval(updateMetrics, 2000); // Update every 2 seconds
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const updateMetrics = () => {
    const allMetrics = performanceLogger.getAllMetrics();
    setMetrics(allMetrics);
    setSummary(allMetrics.summary);
  };

  const handleClear = () => {
    performanceLogger.clearMetrics();
    updateMetrics();
  };

  const handleGenerateReport = () => {
    const report = performanceLogger.generateReport();
    // Copy to clipboard
    navigator.clipboard.writeText(JSON.stringify(report, null, 2));
    alert('Performance report copied to clipboard!');
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={styles.toggleButton}
        title="Open Performance Panel"
      >
        ⚡
      </button>
    );
  }

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <span style={styles.headerIcon}>⚡</span>
          <h3 style={styles.title}>Performance Monitor</h3>
        </div>
        <div style={styles.headerActions}>
          <button onClick={handleGenerateReport} style={styles.actionButton} title="Generate Report">
            📊
          </button>
          <button onClick={handleClear} style={styles.actionButton} title="Clear Metrics">
            🗑️
          </button>
          <button onClick={() => setIsOpen(false)} style={styles.closeButton} title="Close">
            ✕
          </button>
        </div>
      </div>

      <div style={styles.content}>
        {summary && (
          <div style={styles.summarySection}>
            <h4 style={styles.sectionTitle}>Summary</h4>
            {summary.apiCalls && (
              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>API Calls</div>
                <div style={styles.summaryStats}>
                  <div style={styles.statItem}>
                    <span style={styles.statLabel}>Total:</span>
                    <span style={styles.statValue}>{summary.apiCalls.total}</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={styles.statLabel}>Avg:</span>
                    <span style={styles.statValue}>{summary.apiCalls.average.toFixed(2)}ms</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={styles.statLabel}>Min:</span>
                    <span style={styles.statValue}>{summary.apiCalls.min.toFixed(2)}ms</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={styles.statLabel}>Max:</span>
                    <span style={styles.statValue}>{summary.apiCalls.max.toFixed(2)}ms</span>
                  </div>
                </div>
              </div>
            )}

            {summary.renderTimes && (
              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>Render Times</div>
                <div style={styles.summaryStats}>
                  <div style={styles.statItem}>
                    <span style={styles.statLabel}>Total:</span>
                    <span style={styles.statValue}>{summary.renderTimes.total}</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={styles.statLabel}>Avg:</span>
                    <span style={styles.statValue}>{summary.renderTimes.average.toFixed(2)}ms</span>
                  </div>
                </div>
              </div>
            )}

            {summary.errors > 0 && (
              <div style={styles.errorCard}>
                <span style={styles.errorIcon}>⚠️</span>
                <span style={styles.errorText}>{summary.errors} errors logged</span>
              </div>
            )}
          </div>
        )}

        {metrics && metrics.apiCalls.length > 0 && (
          <div style={styles.detailsSection}>
            <h4 style={styles.sectionTitle}>Recent API Calls</h4>
            <div style={styles.listContainer}>
              {metrics.apiCalls.slice(-10).reverse().map((call, index) => (
                <div key={index} style={styles.listItem}>
                  <div style={styles.listItemHeader}>
                    <span style={styles.listItemMethod}>{call.method}</span>
                    <span style={styles.listItemEndpoint}>{call.endpoint}</span>
                    <span style={{
                      ...styles.listItemDuration,
                      ...(call.duration > 1000 ? styles.listItemDurationSlow : {})
                    }}>
                      {call.duration}ms
                    </span>
                  </div>
                  {call.status && (
                    <div style={styles.listItemMeta}>
                      <span style={styles.listItemStatus}>Status: {call.status}</span>
                      {call.payloadSize && (
                        <span style={styles.listItemSize}>{call.payloadSize} bytes</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  toggleButton: {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00d4ff 0%, #5b8def 100%)',
    border: 'none',
    color: '#ffffff',
    fontSize: '24px',
    cursor: 'pointer',
    boxShadow: '0 4px 20px rgba(0, 212, 255, 0.4)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  panel: {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    width: '400px',
    maxHeight: '600px',
    background: 'rgba(15, 23, 42, 0.95)',
    backdropFilter: 'blur(20px)',
    borderRadius: '16px',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    padding: '16px 20px',
    borderBottom: '1px solid rgba(0, 212, 255, 0.2)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  headerIcon: {
    fontSize: '1.5em',
    color: '#00d4ff',
  },
  title: {
    color: '#ffffff',
    fontSize: '1.1em',
    fontWeight: '700',
    margin: 0,
  },
  headerActions: {
    display: 'flex',
    gap: '8px',
  },
  actionButton: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'rgba(0, 212, 255, 0.1)',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    color: '#00d4ff',
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  closeButton: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    color: '#ef4444',
    cursor: 'pointer',
    fontSize: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  content: {
    padding: '20px',
    overflowY: 'auto',
    flex: 1,
  },
  summarySection: {
    marginBottom: '24px',
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: '0.9em',
    fontWeight: '700',
    marginBottom: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  summaryCard: {
    padding: '16px',
    background: 'rgba(0, 212, 255, 0.05)',
    borderRadius: '12px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    marginBottom: '12px',
  },
  summaryLabel: {
    color: '#00d4ff',
    fontSize: '0.85em',
    fontWeight: '600',
    marginBottom: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  summaryStats: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
  },
  statItem: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85em',
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
  },
  statValue: {
    color: '#ffffff',
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  errorCard: {
    padding: '12px 16px',
    background: 'rgba(239, 68, 68, 0.1)',
    borderRadius: '12px',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: '#fca5a5',
    fontSize: '0.85em',
  },
  errorIcon: {
    fontSize: '1.2em',
  },
  errorText: {
    fontWeight: '600',
  },
  detailsSection: {
    marginTop: '20px',
  },
  listContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '300px',
    overflowY: 'auto',
  },
  listItem: {
    padding: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '10px',
    border: '1px solid rgba(0, 212, 255, 0.1)',
  },
  listItemHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '6px',
  },
  listItemMethod: {
    padding: '2px 8px',
    background: 'rgba(0, 212, 255, 0.2)',
    color: '#00d4ff',
    borderRadius: '4px',
    fontSize: '0.75em',
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  listItemEndpoint: {
    flex: 1,
    color: '#ffffff',
    fontSize: '0.85em',
    fontWeight: '500',
  },
  listItemDuration: {
    color: '#00ff88',
    fontSize: '0.85em',
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  listItemDurationSlow: {
    color: '#ffa500',
  },
  listItemMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75em',
    color: 'rgba(255, 255, 255, 0.5)',
  },
  listItemStatus: {
    fontFamily: 'monospace',
  },
  listItemSize: {
    fontFamily: 'monospace',
  },
};

