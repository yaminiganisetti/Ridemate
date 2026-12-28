export default function Card({ children, className = '', hover = false, colored = false }) {
  const base = colored ? 'card' : hover ? 'card' : 'card'
  return <div className={`${base} ${className}`}>{children}</div>
}
