
import { Search, X } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useState, type FormEvent } from 'react'

interface SearchBarProps {
  placeholder?: string
  large?: boolean
}

function SearchBar({
  placeholder = 'Rechercher un service hospitalier...',
  large = false,
}: SearchBarProps) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [query, setQuery] = useState(searchParams.get('q') || '')

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const search = query.trim()

    navigate(
      search
        ? `/recherche?q=${encodeURIComponent(search)}`
        : '/recherche'
    )
  }

  const handleChange = (value: string) => {
    setQuery(value)

    // Filtrage dynamique uniquement sur la page Recherche
    if (window.location.pathname === '/recherche') {
      const search = value.trim()

      navigate(
        search
          ? `/recherche?q=${encodeURIComponent(search)}`
          : '/recherche',
        { replace: true }
      )
    }
  }

  return (
    <form
      className={`search-bar ${large ? 'search-bar-large' : ''}`}
      onSubmit={handleSearch}
    >
      <Search className="search-icon" size={21} />

      <input
        type="text"
        value={query}
        onChange={(event) => handleChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Rechercher un service"
      />

      {query && (
        <button
          type="button"
          className="clear-search"
          onClick={() => handleChange('')}
          aria-label="Effacer la recherche"
        >
          <X size={18} />
        </button>
      )}

      <button type="submit" className="search-button">
        Rechercher
      </button>
    </form>
  )
}

export default SearchBar
