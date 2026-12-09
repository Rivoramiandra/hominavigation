
import { Link } from 'react-router-dom'
import { Hospital } from 'lucide-react'

function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <Hospital size={25} />
          </div>

          <div className="brand-text">
            <span>HOMI</span>
            <small>NAVIGATION</small>
          </div>
        </Link>
      </div>
    </header>
  )
}

export default Header
