
import { MapPin, Layers, Info } from 'lucide-react'
import CarteHopital from '../components/maps/CarteHopital'

function CarteGenerale() {
  return (
    <div className="map-page">
      <section className="map-page-header">
        <div>
          <span className="page-eyebrow">
            <MapPin size={16} />
            PLAN DE L'HÔPITAL
          </span>

          <h1>Carte du centre hospitalier</h1>

          <p>
            Explorez le Centre Hospitalier de Soavinandriana
            et repérez les différents bâtiments et services.
          </p>
        </div>

        <div className="map-status">
          <span className="status-dot" />
          Carte disponible
        </div>
      </section>

      <section className="map-container-section">
        <div className="map-toolbar">
          <div className="map-toolbar-title">
            <Layers size={19} />
            <span>Plan général de l'hôpital</span>
          </div>

          <span className="map-toolbar-info">
            <Info size={15} />
            Carte interactive
          </span>
        </div>

        <div className="map-display">
          <CarteHopital />
        </div>
      </section>

      <div className="map-help">
        <Info size={18} />
        <p>
          Utilisez les commandes de zoom pour explorer le plan
          et visualiser les différentes zones de l'hôpital.
        </p>
      </div>
    </div>
  )
}

export default CarteGenerale
