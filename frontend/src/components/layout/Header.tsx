import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'

function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <MapPin size={25} />
          </div>

          <div className="brand-text">
            <span>HomiMap</span>
            <small>Centre Hospitalier de Soavinandriana(CENHOSOA)</small>
          </div>
        </Link>
      </div>
    </header>
  )
}

export default Header