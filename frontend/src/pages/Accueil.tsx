import { Link } from 'react-router-dom'
import {
  MapPin,
  ShieldCheck,
  Search,
  ArrowRight,
} from 'lucide-react'

import hopitalHeroBg from '../assets/hospital.jpg'

function Accueil() {
  return (
    <div className="home-page">
      <style>{`
        .accueil-hero-section {
          position: relative;
          background-image:
            linear-gradient(
              115deg,
              rgba(240, 246, 255, 0.94) 0%,
              rgba(248, 251, 255, 0.88) 55%,
              rgba(237, 245, 255, 0.82) 100%
            ),
            url(${hopitalHeroBg});
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }

        .accueil-hero-visual {
          position: relative;
          width: 100%;
          max-width: 440px;
          aspect-ratio: 1 / 1;
          margin-left: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 24px;
          background: linear-gradient(145deg, #2b7de9, #1756b0);
          border: 1px solid rgba(255, 255, 255, 0.35);
          box-shadow: 0 16px 36px rgba(23, 59, 100, 0.18);
          overflow: hidden;
        }

        .accueil-floating-card {
          position: absolute;
          bottom: 18px;
          left: 18px;
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 13px;
          background: rgba(255, 255, 255, 0.96);
          box-shadow: 0 8px 24px rgba(15, 38, 70, 0.2);
        }

        .accueil-floating-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #eaf3ff;
          color: #2474c7;
          flex-shrink: 0;
        }

        .accueil-floating-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .accueil-floating-text strong {
          color: #24476d;
          font-size: 13px;
        }

        .accueil-floating-text small {
          color: #8292a6;
          font-size: 11px;
        }

        @media (max-width: 850px) {
          .accueil-hero-visual {
            margin: 0 auto;
            max-width: 380px;
          }
        }

        @media (max-width: 600px) {
          .accueil-floating-card {
            bottom: 10px;
            left: 10px;
            padding: 9px 12px;
          }
        }
      `}</style>

      <section className="hero-section accueil-hero-section">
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

          <div className="accueil-hero-visual">
            <div className="accueil-floating-card">
              <div className="accueil-floating-icon">
                <MapPin size={21} />
              </div>

              <div className="accueil-floating-text">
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