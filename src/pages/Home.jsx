
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/Home.css'
import { useDispatch } from 'react-redux'
import { addToArchive as addToArchiveAction } from '../features/archive/archiveSlice'
import {
  getPopularMovies,
  getBooks,
  getPopularMusic,
  addMediaToArchive,
} from '../services/api'

const genreNames = {
  12: 'Adventure',
  14: 'Fantasy',
  16: 'Animation',
  18: 'Drama',
  27: 'Horror',
  28: 'Action',
  35: 'Comedy',
  36: 'History',
  37: 'Western',
  53: 'Thriller',
  80: 'Crime',
  99: 'Documentary',
  878: 'Sci-Fi',
  9648: 'Mystery',
  10402: 'Music',
  10749: 'Romance',
  10751: 'Family',
  10752: 'War',
  10770: 'TV Movie',
}

function Home() {
  const [isLoading, setIsLoading] = useState(true)
  const [apiMovies, setApiMovies] = useState([])
  const [apiBooks, setApiBooks] = useState([])
  const [apiMusic, setApiMusic] = useState([])
  const [search, setSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [category, setCategory] = useState('ALL')
  const [genre, setGenre] = useState('ALL')
  const [sortBy, setSortBy] = useState('RECOMMENDED')
  const [selectedMedia, setSelectedMedia] = useState(null)
  const [failedImages, setFailedImages] = useState([])

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('archivioCurrentUser')) || null
    } catch {
      return null
    }
  })

  // Fetch popular movies from TMDB
  useEffect(() => {
    let isMounted = true

    async function fetchMovies() {
      try {
        const movies = await getPopularMovies()

        if (isMounted) {
          setApiMovies(movies)
        }
      } catch (error) {
        console.error('Error fetching movies:', error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchMovies()

    return () => {
      isMounted = false
    }
  }, [])

  // Fetch books from Open Library
  useEffect(() => {
    let isMounted = true

    async function fetchBooks() {
      try {
        const books = await getBooks()

        if (isMounted) {
          setApiBooks(books)
        }
      } catch (error) {
        console.error('Error fetching books:', error)
      }
    }

    fetchBooks()

    return () => {
      isMounted = false
    }
  }, [])

  // Fetch music from iTunes
  useEffect(() => {
    let isMounted = true

    async function fetchMusic() {
      try {
        const music = await getPopularMusic()

        if (isMounted) {
          setApiMusic(music)
        }
      } catch (error) {
        console.error('Error fetching music:', error)
      }
    }

    fetchMusic()

    return () => {
      isMounted = false
    }
  }, [])

  // Convert TMDB movie data into our media format
  const formattedApiMovies = useMemo(() => {
    return apiMovies.map((movie) => ({
      id: movie.id,
      title: movie.title,
      category: 'FILMS',
      year: movie.release_date
        ? Number(movie.release_date.slice(0, 4))
        : 0,
      genre:
        movie.genre_ids
          ?.map((id) => genreNames[id])
          .filter(Boolean)
          .join(', ') || 'Movie',
      creator: '',
      description: movie.overview || 'No description available.',
      image: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : '',
    }))
  }, [apiMovies])

  // Convert Open Library book data into our media format
  const formattedApiBooks = useMemo(() => {
    return apiBooks.map((book) => ({
      id: book.key,
      title: book.title || 'Untitled',
      category: 'BOOKS',
      year: book.first_publish_year || 0,
      genre: book.subject
        ? book.subject.slice(0, 3).join(', ')
        : 'Book',
      creator: book.author_name
        ? book.author_name.join(', ')
        : 'Unknown author',
      description: 'No description available.',
      image: book.cover_i
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
        : '',
    }))
  }, [apiBooks])

  // Convert iTunes music data into our media format
  const formattedApiMusic = useMemo(() => {
    return apiMusic.map((music) => ({
      id: music.collectionId,
      title: music.collectionName || 'Untitled Album',
      category: 'MUSIC',
      year: music.releaseDate
        ? Number(music.releaseDate.slice(0, 4))
        : 0,
      genre: music.primaryGenreName || 'Music',
      creator: music.artistName || 'Unknown artist',
      description: 'No description available.',
      image: music.artworkUrl600 || music.artworkUrl100 || '',
    }))
  }, [apiMusic])

  // Combine movies, books and music from APIs
  const allMediaItems = useMemo(() => {
    return [
      ...formattedApiMovies,
      ...formattedApiBooks,
      ...formattedApiMusic,
    ]
  }, [formattedApiMovies, formattedApiBooks, formattedApiMusic])

  const dispatch = useDispatch()

  // Search, filter and sort media
  const filteredMedia = useMemo(() => {
    let results = allMediaItems.filter((item) => {
      const matchesSearch = [
        item.title,
        item.category,
        item.genre,
        item.creator,
        String(item.year),
      ]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase().trim())

      const matchesCategory =
        category === 'ALL' || item.category === category

      const matchesGenre =
        genre === 'ALL' ||
        item.genre.toLowerCase().includes(genre.toLowerCase())

      return matchesSearch && matchesCategory && matchesGenre
    })

    if (sortBy === 'NEWEST') {
      results = [...results].sort((a, b) => b.year - a.year)
    } else if (sortBy === 'OLDEST') {
      results = [...results].sort((a, b) => a.year - b.year)
    } else if (sortBy === 'TITLE') {
      results = [...results].sort((a, b) =>
        a.title.localeCompare(b.title)
      )
    }

    return results
  }, [allMediaItems, search, category, genre, sortBy])

  // Add media to the user's archive
  async function addToArchive(item) {
    if (!user) {
      window.alert('Please sign in to build your archive.')
      return
    }

    try {
      const apiSource =
        item.category === 'FILMS'
          ? 'TMDB'
          : item.category === 'BOOKS'
            ? 'Open Library'
            : 'iTunes'

      await addMediaToArchive({
        userId: user.id,
        apiId: item.id,
        apiSource,
        title: item.title,
        mediaType: item.category,
        releaseYear: item.year,
        posterUrl: item.image,
        description: item.description,
      })

      const archivedItem = {
        ...item,
        archivedAt: new Date().toISOString(),
      }

      dispatch(addToArchiveAction(archivedItem))

      window.alert(`${item.title} has been added to your archive!`)
    } catch (error) {
      window.alert(error.message)
    }
  }

  function markImageFailed(itemId) {
    setFailedImages((previous) =>
      previous.includes(itemId) ? previous : [...previous, itemId]
    )
  }

  return (
    <main className="home-page">
      <header className="home-navbar">
        <Link to="/home" className="home-brand">
          ARCHIVIO<span>.</span>
        </Link>

        <Link
          to="/profile"
          className="home-user-link"
          aria-label="Open your profile"
        >
          <span className="home-avatar">
            {user
              ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() ||
                user.username?.[0]?.toUpperCase() ||
                'A'
              : 'A'}
          </span>

          {user?.username && (
            <span className="home-username">@{user.username}</span>
          )}
        </Link>
      </header>

      <section className="home-discovery">
        <div className="home-search-row">
          <label className="home-search-box">
            <span aria-hidden="true">⌕</span>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search films, books, music, artists..."
              aria-label="Search media"
            />

            {search && (
              <button
                type="button"
                className="home-clear-search"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </label>

          <button
            type="button"
            className={`home-filter-button ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters((previous) => !previous)}
            aria-expanded={showFilters}
          >
            <span aria-hidden="true">☷</span> FILTER
          </button>
        </div>

        {showFilters && (
          <div className="home-filter-panel">
            <label>
              CATEGORY
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="ALL">All media</option>
                <option value="FILMS">Films</option>
                <option value="BOOKS">Books</option>
                <option value="MUSIC">Music</option>
              </select>
            </label>

            <label>
              GENRE
              <select
                value={genre}
                onChange={(event) => setGenre(event.target.value)}
              >
                <option value="ALL">All genres</option>
                <option value="Sci-Fi">Sci-Fi</option>
                <option value="Drama">Drama</option>
                <option value="Adventure">Adventure</option>
                <option value="Thriller">Thriller</option>
                <option value="Romance">Romance</option>
                <option value="Mystery">Mystery</option>
                <option value="Classic">Classic</option>
                <option value="Hip-Hop">Hip-Hop</option>
                <option value="Electronic">Electronic</option>
              </select>
            </label>

            <label>
              SORT BY
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="RECOMMENDED">Recommended</option>
                <option value="NEWEST">Newest release</option>
                <option value="OLDEST">Oldest release</option>
                <option value="TITLE">Title A–Z</option>
              </select>
            </label>

            <button
              type="button"
              className="home-reset-filters"
              onClick={() => {
                setCategory('ALL')
                setGenre('ALL')
                setSortBy('RECOMMENDED')
                setSearch('')
              }}
            >
              RESET FILTERS
            </button>
          </div>
        )}

        <div className="home-results-info"></div>

        {isLoading ? (
          <div className="home-no-results" role="status" aria-live="polite">
            <h2>Preparing your archive...</h2>
            <p>Gathering stories worth keeping.</p>
          </div>
        ) : filteredMedia.length > 0 ? (
          <div className="home-media-grid">
            {filteredMedia.map((item, index) => (
              <button
                type="button"
                className={`home-media-card home-media-card-${(index % 3) + 1}`}
                key={`${item.category}-${item.id}`}
                onClick={() => setSelectedMedia(item)}
                aria-label={`View details for ${item.title}`}
              >
                {failedImages.includes(item.id) || !item.image ? (
                  <span className="home-image-fallback">
                    <span>{item.category}</span>
                    <strong>{item.title}</strong>
                    <small>{item.creator}</small>
                  </span>
                ) : (
                  <img
                    src={item.image}
                    alt={`${item.title} cover`}
                    loading="lazy"
                    onError={() => markImageFailed(item.id)}
                  />
                )}

                <span className="home-card-overlay">
                  <span>{item.category}</span>
                  <strong>{item.title}</strong>
                  <small>{item.year || 'Year unavailable'}</small>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="home-no-results">
            <h2>Nothing found.</h2>
            <p>Try another title or adjust your filters.</p>
          </div>
        )}
      </section>

      {selectedMedia && (
        <div
          className="home-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedMedia(null)
            }
          }}
        >
          <section
            className="home-media-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-modal-title"
          >
            <button
              type="button"
              className="home-modal-close"
              onClick={() => setSelectedMedia(null)}
              aria-label="Close details"
            >
              ×
            </button>

            <div className="home-modal-cover">
              {failedImages.includes(selectedMedia.id) ||
              !selectedMedia.image ? (
                <div className="home-image-fallback">
                  <span>{selectedMedia.category}</span>
                  <strong>{selectedMedia.title}</strong>
                </div>
              ) : (
                <img
                  src={selectedMedia.image}
                  alt={`${selectedMedia.title} cover`}
                />
              )}
            </div>

            <div className="home-modal-information">
              <span className="home-modal-category">
                {selectedMedia.category}
              </span>

              <h2 id="home-modal-title">{selectedMedia.title}</h2>
              <p className="home-modal-year">
                {selectedMedia.year || 'Year unavailable'}
              </p>
              <p><strong>Genre:</strong> {selectedMedia.genre}</p>

              {selectedMedia.category !== 'FILMS' && (
                <p>
                  <strong>
                    {selectedMedia.category === 'BOOKS' ? 'Author' : 'Artist'}:
                  </strong>{' '}
                  {selectedMedia.creator}
                </p>
              )}

              <p className="home-modal-description">
                {selectedMedia.description}
              </p>

              <button
                type="button"
                className="home-add-button"
                onClick={() => addToArchive(selectedMedia)}
              >
                + ADD TO ARCHIVE
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default Home
