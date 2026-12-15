export default function Loading() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#E9E0F7',
      color: '#51416B',
      fontFamily: 'Georgia, serif',
      gap: '16px'
    }}>
      <style>{`
        @keyframes lunelleFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes lunelleLoad {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
      `}</style>

      <div style={{
        fontSize: '52px',
        animation: 'lunelleFloat 1.8s ease-in-out infinite'
      }}>☾</div>

      <div style={{
        fontSize: '32px',
        fontStyle: 'italic'
      }}>Lunelle</div>

      <p style={{ fontSize: '14px' }}>
        Opening your little universe...
      </p>

      <div style={{
        width: '120px',
        height: '4px',
        background: '#CBB6E7',
        borderRadius: '10px',
        overflow: 'hidden'
      }}>
        <div style={{
          width: '45%',
          height: '100%',
          background: '#9171B1',
          animation: 'lunelleLoad 1.5s infinite'
        }} />
      </div>
    </div>
  )
}
