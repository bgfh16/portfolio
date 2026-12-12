// ItemDetail.jsx - the page for one found item, opened from a card on the board.
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

// Shown when the finder did not upload a photo
const PLACEHOLDER_IMAGE = '/firefly-finds-logo.svg'

function ItemDetail() {
  // useParams reads the :id part of the address (/item/:id) and gives it to us
  const { id } = useParams()

  const [item, setItem] = useState(null)      // the item once loaded (null = nothing yet)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Runs when the page opens, and again if the id in the address changes
  useEffect(() => {
    async function loadItem() {
      // We list the columns we need. Never select('*') on items (finder_code is private).
      const { data, error } = await supabase
        .from('items')
        .select('id, name, description, category, location_found, date_found, photo_url, status')
        .eq('id', id)      // only the item whose id matches the address
        .maybeSingle()     // gives one item, or null if there is none (no error)

      if (error || !data) {
        setNotFound(true) // a wrong or made-up address ends up here
        if (error) console.error(error)
      } else {
        setItem(data)
      }
      setLoading(false)
    }

    loadItem()
  }, [id])

  if (loading) {
    return <p className="board-message">Loading item...</p>
  }

  if (notFound) {
    return (
      <div className="detail-message">
        <title>Firefly Finds - Item Not Found</title>
        <h1>We couldn't find that item</h1>
        <p>It may have been removed, or the link may be wrong.</p>
        <Link to="/board" className="back-link">← Back to found items</Link>
      </div>
    )
  }

  // Formats a date, E.g: Turn 2026-11-21 into "21 November 2026"
  const prettyDate = new Date(item.date_found + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="item-detail">
      <title>{`Firefly Finds - ${item.name}`}</title>

      <Link to="/board" className="back-link">← Back to found items</Link>

      <img
        className={item.photo_url ? 'detail-photo' : 'detail-photo detail-photo-placeholder'}
        src={item.photo_url || PLACEHOLDER_IMAGE}
        alt={item.name}
      />

      <div className="detail-heading">
        <h1>{item.name}</h1>
        <span className="item-category">{item.category}</span>
      </div>

      <p className="detail-description">{item.description}</p>

      <dl className="detail-facts">
        <dt>Location found</dt>
        <dd>{item.location_found}</dd>
        <dt>Date found</dt>
        <dd>{prettyDate}</dd>
      </dl>

      {/* Leads to the claim form */}
      {/* Only unclaimed items can be claimed; otherwise show a note instead of the button */}
      {item.status === 'unclaimed' ? (
        <Link to={`/item/${item.id}/claim`} className="glow-button claim-link">
          Claim this item
        </Link>
      ) : (
        <p className="claimed-notice">This item has already been claimed.</p>
      )}
    </div>
  )
}

export default ItemDetail