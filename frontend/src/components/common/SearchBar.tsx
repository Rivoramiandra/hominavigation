
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useState, type FormEvent } from 'react'

interface SearchBarProps {
  placeholder?: string
  large?: boolean
}

function SearchBar({
  placeholder = 'Rechercher un service hospitalier...',
  large = false,
}: SearchBarProps) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const value = query.trim()

    if (value) {
      navigate(`/recherche?q=${encodeURIComponent(value)}`)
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
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label="Rechercher un service"
      />

      {query && (
        <button
          type="button"
          className="clear-search"
          onClick={() => setQuery('')}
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
