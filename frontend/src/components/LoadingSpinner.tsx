import React from 'react';

const LoadingSpinner: React.FC = () => {
  const styles: { [key: string]: React.CSSProperties } = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '3rem',
      color: '#8C857B',
      textAlign: 'center'
    },
    row: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '1.5rem'
    },
    block: {
      width: '50px',
      height: '50px',
      backgroundColor: '#f9f7f2',
      color: '#ff8042',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.5rem',
      fontWeight: 'bold',
      boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.row}>
        <div style={{...styles.block, animation: 'bounce 1s infinite 0s'}}>A</div>
        <div style={{...styles.block, animation: 'bounce 1s infinite 0.2s'}}>B</div>
        <div style={{...styles.block, animation: 'bounce 1s infinite 0.4s'}}>C</div>
      </div>
      <h3>Finding the perfect fit...</h3>
      <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>Curating a list of magical names</p>
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;