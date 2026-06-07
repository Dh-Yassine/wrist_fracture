export default function BracketedCard({ children, className = '', thick = false, style }) {
  return (
    <div className={`bracketed ${thick ? 'bracketed-thick' : ''} ${className}`} style={style}>
      <span className="bracket-corner-bl" aria-hidden />
      <span className="bracket-corner-br" aria-hidden />
      {children}
    </div>
  );
}
