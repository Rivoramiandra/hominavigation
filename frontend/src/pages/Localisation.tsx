
import { useParams, Link } from 'react-router-dom'
import { MapPin, Building2, Layers, DoorOpen, ArrowLeft } from 'lucide-react'
import { services } from '../data/services'
import CarteHopital from '../components/maps/CarteHopital'

function Localisation() {
  const { id } = useParams<{ id: string }>()
  const service = services.find((item) => item.id === id)

  if (!service) {
    return (
      <div className="location-not-found">
        <h2>Service introuvable</h2>
        <p>Ce service n'existe pas dans notre répertoire.</p>
        <Link to="/recherche">Retour à la recherche</Link>
      </div>
    )
  }

  return (
    <div className="location-page">
      <Link to="/recherche" className="back-link">
        <ArrowLeft size={18} />
        Retour aux services
      </Link>

      <div className="location-heading">
        <span className="page-eyebrow">
          <MapPin size={16} />
          LOCALISATION DU SERVICE
        </span>
        <h1>{service.nom}</h1>
        <p>{service.description}</p>
      </div>

      <section className="location-details">
        <div className="location-detail">
          <Building2 size={22} />
          <div>
            <small>Bâtiment</small>
            <strong>{service.batiment}</strong>
          </div>
        </div>

        <div className="location-detail">
          <Layers size={22} />
          <div>
            <small>Étage</small>
            <strong>{service.niveau}</strong>
          </div>
        </div>

        <div className="location-detail">
          <DoorOpen size={22} />
          <div>
            <small>Porte</small>
            <strong>{service.porte}</strong>
          </div>
        </div>
      </section>

      <section className="location-map-section">
        <h2>Repérer le service sur le plan</h2>
        <div className="location-map">
          <CarteHopital />
        </div>
      </section>
    </div>
  )
}

export default Localisation
