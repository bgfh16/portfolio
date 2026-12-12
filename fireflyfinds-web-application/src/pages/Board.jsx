// Board.jsx - shows every found item as a card, newest first.
import { useState, useEffect } from 'react'
import { CATEGORIES } from '../lib/categories' // the shared list of categories
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient' // our connection to Supabase

// Shown on a card when the finder did not upload a photo
const PLACEHOLDER_IMAGE = '/firefly-finds-logo.svg'

function Board() {
  // The list of items from the database (starts empty)
  const [items, setItems] = useState([])
  const [searchText, setSearchText] = useState('')       // what the owner typed in the search box
  const [categoryFilter, setCategoryFilter] = useState('') // chosen category ('' means all)
  const [loading, setLoading] = useState(true)        // true until the items have arrived
  const [errorMessage, setErrorMessage] = useState('') // text shown if loading fails

  // useEffect runs code AFTER the page has appeared on screen.
  // The empty list [] at the end means "run once, when the page first opens".
  useEffect(() => {
    async function loadItems() {
      // We list the columns we need. We must NEVER use select('*') on items,
      // because finder_code is private and anon is not allowed to read it.
      const { data, error } = await supabase
        .from('items')
        .select('id, name, description, category, photo_url, status, created_at')
        .order('created_at', { ascending: false }) // newest first

      if (error) {
        setErrorMessage('Sorry, we could not load the found items. Please try again later.')
        console.error(error)
      } else {
        setItems(data) // storing the items makes React redraw the page with them
      }
      setLoading(false)
    }

    loadItems()
  }, [])

  // Empties the search box and the category filter
  function handleClearFilters() {
    setSearchText('')
    setCategoryFilter('')
  }

  // Work out which items to show. An item must pass BOTH the category filter and the search.
  const searchLower = searchText.trim().toLowerCase()
  const visibleItems = items.filter((item) => {
    const matchesCategory = categoryFilter === '' || item.category === categoryFilter
    const matchesSearch =
      searchLower === '' ||
      item.name.toLowerCase().includes(searchLower) ||
      item.description.toLowerCase().includes(searchLower)
    return matchesCategory && matchesSearch
  })

  return (
    <>
      <title>Firefly Finds - Found Items</title>

      <h1>Found Items</h1>

      {/* Search box and category filter, shown once there are items to filter */}
      {!loading && !errorMessage && items.length > 0 && (
        <div className="board-filters">
          <input
            type="search"
            className="board-search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search by name or description"
            aria-label="Search found items"
          />
          <select
            className="board-category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Conditional rendering: show only the part that matches the current situation */}
      {loading && <p className="board-message">Loading found items...</p>}

      {errorMessage && <p className="form-error board-message">{errorMessage}</p>}

      {!loading && !errorMessage && items.length === 0 && (
        <p className="board-message empty-state">
          No items have been posted yet. When someone finds something, it will glow here!
        </p>
      )}

      {/* map turns each item into a card */}
      {/* Items exist, but none pass the search and filter */}
      {!loading && !errorMessage && items.length > 0 && visibleItems.length === 0 && (
        <div className="board-message">
          <p>Nothing matches your search. Try different words or another category.</p>
          <button type="button" className="copy-button" onClick={handleClearFilters}>
            Clear filters
          </button>
        </div>
      )}

      <div className="item-grid">
      {visibleItems.map((item) => (
          <Link key={item.id} to={`/item/${item.id}`} className={item.status === 'unclaimed' ? 'item-card' : 'item-card item-card-claimed'}>
            <img
              className={item.photo_url ? 'item-photo' : 'item-photo item-photo-placeholder'}
              src={item.photo_url || PLACEHOLDER_IMAGE}
              alt={item.name}
            />
            <div className="item-card-body">
              <h2 className="item-name">{item.name}</h2>
              <span className="item-category">{item.category}</span>
              {/* Shown on any item that is no longer unclaimed */}
              {item.status !== 'unclaimed' && <span className="claimed-tag">Claimed</span>}
            </div>
            </Link>
        ))}
      </div>
    </>
  )
}

export default Board