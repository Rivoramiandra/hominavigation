
import { MapPin, ArrowRight } from 'lucide-react'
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

        <h3>{service.nom}</h3>

        <p>
          {service.description || service.batiment}
        </p>
      </div>

      <div className="service-card-arrow">
        <ArrowRight size={20} />
      </div>
    </Link>
  )
}

export default ServiceCard
