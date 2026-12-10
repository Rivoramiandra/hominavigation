
import { MapPin, ArrowRight, Building2, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Service } from '../../types/index'

interface ServiceCardProps {
  service: Service
}

function ServiceCard({ service }: ServiceCardProps) {
  return (
    <Link
      to={`/services/${service.id}`}
      className="service-card"
    >
      <div className="service-card-icon">
        <MapPin size={22} />
      </div>

      <div className="service-card-content">
        <span className="service-category">
          {service.categorie || 'Service hospitalier'}
        </span>

        <h3>{service.nom || 'Service sans nom'}</h3>

        <div className="service-card-location">
          {service.batiment && (
            <span>
              <Building2 size={15} />
              Bâtiment {service.batiment}
            </span>
          )}

          {service.niveau && (
            <span>
              <Layers size={15} />
              {service.niveau}
            </span>
          )}
        </div>

        {service.description && (
          <p>{service.description}</p>
        )}
      </div>

      <div className="service-card-arrow">
        <ArrowRight size={20} />
      </div>
    </Link>
  )
}

export default ServiceCard
