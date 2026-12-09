
import { Link } from 'react-router-dom'
import {
  Building2,
  MapPin,
  ShieldCheck,
  Search,
  ArrowRight,
} from 'lucide-react'

function Accueil() {
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-label">
              <span className="status-dot" />
              Centre Hospitalier de Soavinandriana
            </div>

            <h1>
              Trouvez facilement
              <br />
              votre <span>service hospitalier.</span>
            </h1>

            <p className="hero-description">
              Bienvenue sur HOMI Navigation, votre guide pour retrouver
              rapidement les différents services au sein de notre hôpital.
            </p>

            <div className="hero-search">
              <Link to="/recherche" className="hero-search-button">
                <Search size={21} />
                <span>Rechercher un service</span>
                <ArrowRight size={19} />
              </Link>
            </div>

            <div className="hero-help">
              <ShieldCheck size={17} />
              <span>Une recherche simple et rapide</span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="/images/hospital.jpg"
              alt="Centre Hospitalier de Soavinandriana"
              onError={(event) => {
                event.currentTarget.style.display = 'none'
              }}
            />

            <div className="hero-image-placeholder">
              <Building2 size={64} />
              <span>Centre Hospitalier de Soavinandriana</span>
            </div>

            <div className="floating-card">
              <div className="floating-icon">
                <MapPin size={21} />
              </div>
              <div>
                <strong>Votre destination</strong>
                <small>Retrouvez votre service</small>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Accueil
