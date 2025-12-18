import React from 'react';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
];

export default function LanguageSelector({ 
  userId, 
  sourceLanguage, 
  targetLanguage, 
  onSourceLanguageChange, 
  onTargetLanguageChange, 
  onSetLanguage, 
  loading = false 
}) {
  const handleSourceLanguageChange = (e) => {
    const newLanguage = e.target.value;
    onSourceLanguageChange(newLanguage);
  };

  const handleTargetLanguageChange = (e) => {
    const newLanguage = e.target.value;
    onTargetLanguageChange(newLanguage);
  };

  const handleSetLanguage = () => {
    if (userId && targetLanguage) {
      onSetLanguage(userId, targetLanguage);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.iconWrapper}>
          <span style={styles.icon}>⚡</span>
        </div>
        <div>
          <label style={styles.label}>Translation Settings</label>
          <div style={styles.labelSubtext}>Select source and target languages</div>
        </div>
      </div>
      
      <div style={styles.languageRow}>
        <div style={styles.languageGroup}>
          <div style={styles.languageLabel}>
            <span style={styles.labelIcon}>FROM</span>
            <span style={styles.labelText}>Source Language</span>
          </div>
          <div style={styles.selectWrapper}>
            <select
              value={sourceLanguage}
              onChange={handleSourceLanguageChange}
              style={styles.select}
              disabled={loading}
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={styles.arrowContainer}>
          <span style={styles.arrow}>→</span>
        </div>

        <div style={styles.languageGroup}>
          <div style={styles.languageLabel}>
            <span style={styles.labelIcon}>TO</span>
            <span style={styles.labelText}>Target Language</span>
          </div>
          <div style={styles.selectWrapper}>
            <select
              value={targetLanguage}
              onChange={handleTargetLanguageChange}
              style={styles.select}
              disabled={loading}
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div style={styles.currentLanguage}>
        <span style={styles.currentLabel}>Translation:</span>
        <span style={styles.currentValue}>
          {languages.find(l => l.code === sourceLanguage)?.name} → {languages.find(l => l.code === targetLanguage)?.name}
        </span>
      </div>
    </div>
  );
}

const styles = {
  container: {
    marginBottom: '30px',
    padding: '28px',
    background: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '20px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '24px',
  },
  iconWrapper: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(168, 85, 247, 0.2))',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: '1.8em',
    background: 'linear-gradient(135deg, #00d4ff, #a855f7)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  label: {
    fontWeight: '700',
    color: '#ffffff',
    fontSize: '1.1em',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    display: 'block',
    marginBottom: '4px',
  },
  labelSubtext: {
    fontSize: '0.85em',
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '400',
  },
  languageRow: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    gap: '16px',
    alignItems: 'end',
    marginBottom: '16px',
  },
  languageGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  languageLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  labelIcon: {
    padding: '2px 8px',
    background: 'rgba(0, 212, 255, 0.2)',
    color: '#00d4ff',
    borderRadius: '4px',
    fontSize: '0.7em',
    fontWeight: '700',
    letterSpacing: '0.1em',
    border: '1px solid rgba(0, 212, 255, 0.3)',
  },
  labelText: {
    fontSize: '0.85em',
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  arrowContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: '8px',
  },
  arrow: {
    fontSize: '1.5em',
    color: '#00d4ff',
    fontWeight: 'bold',
  },
  selectWrapper: {
    position: 'relative',
  },
  select: {
    width: '100%',
    padding: '16px 20px',
    fontSize: '15px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    borderRadius: '12px',
    outline: 'none',
    color: '#ffffff',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2300d4ff' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 16px center',
    paddingRight: '40px',
  },
  button: {
    padding: '16px 28px',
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
  buttonDisabled: {
    background: 'rgba(255, 255, 255, 0.1)',
    cursor: 'not-allowed',
    boxShadow: 'none',
    opacity: 0.5,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  spinner: {
    display: 'inline-block',
    animation: 'spin 1s linear infinite',
    fontSize: '1.2em',
  },
  currentLanguage: {
    padding: '12px 18px',
    background: 'rgba(0, 212, 255, 0.1)',
    borderRadius: '12px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '1px solid rgba(0, 212, 255, 0.2)',
  },
  currentLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontSize: '0.85em',
  },
  currentValue: {
    color: '#00d4ff',
    fontWeight: '700',
    fontSize: '1em',
  },
};


