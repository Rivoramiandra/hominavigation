
import { useMemo } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, MapPin, ArrowLeft, X } from 'lucide-react'
import { services } from '../data/services'
import ServiceCard from '../components/common/ServiceCard'

function Recherche() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''

  const filteredServices = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim()

    if (!normalizedQuery) return services

    return services.filter((service) =>
      [
        service.nom,
        service.description,
        service.categorie,
        service.batiment,
      ].some((value) => value.toLowerCase().includes(normalizedQuery)),
    )
  }, [query])

  const handleChange = (value: string) => {
    if (value.trim()) {
      setSearchParams({ q: value })
    } else {
      setSearchParams({})
    }
  }

  return (
    <div className="search-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} />
        Retour à l'accueil
      </Link>

      <section className="search-page-heading">
        <span className="page-eyebrow">
          <MapPin size={16} />
          ANNUAIRE DES SERVICES
        </span>

        <h1>Quel service recherchez-vous ?</h1>
        <p>
          Recherchez un service pour découvrir sa localisation
          dans le centre hospitalier.
        </p>
      </section>

      <div className="search-page-input">
        <Search size={21} />
        <input
          type="search"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="Exemple : Laboratoire, Radiologie..."
          aria-label="Rechercher un service"
        />
        {query && (
          <button
            type="button"
            onClick={() => setSearchParams({})}
            aria-label="Effacer la recherche"
          >
            <X size={19} />
          </button>
        )}
      </div>

      <div className="search-results-heading">
        <h2>{query ? 'Résultats de recherche' : 'Tous les services'}</h2>
        <span>{filteredServices.length} service(s)</span>
      </div>

      {filteredServices.length > 0 ? (
        <div className="services-grid">
          {filteredServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : (
        <div className="empty-search">
          <Search size={35} />
          <h3>Aucun service trouvé</h3>
          <p>Essayez avec un autre nom de service.</p>
          <button type="button" onClick={() => setSearchParams({})}>
            Voir tous les services
          </button>
        </div>
      )}
    </div>
  )
}

export default Recherche
