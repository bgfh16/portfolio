// ClaimItem.jsx - the form an owner uses to claim a found item.
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

function ClaimItem() {
  const { id } = useParams() // the item's id, from the address /item/:id/claim

  const [item, setItem] = useState(null)          // the item being claimed
  const [loadingItem, setLoadingItem] = useState(true)
  const [detail, setDetail] = useState('')        // what the owner types
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [claimReference, setClaimReference] = useState('') // set after a successful claim
  const [copied, setCopied] = useState(false)

  // Load the item's name and status when the page opens
  useEffect(() => {
    async function loadItem() {
      // Explicit columns only. Never select('*') on items (finder_code is private).
      const { data, error } = await supabase
        .from('items')
        .select('id, name, status')
        .eq('id', id)
        .maybeSingle()

      if (error) console.error(error)
      setItem(data) // null if the item does not exist
      setLoadingItem(false)
    }

    loadItem()
  }, [id])

  // Runs when the owner submits the claim
  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setErrorMessage('')

    // Call the submit_claim database function. The p_ names must match its inputs exactly.
    const { data, error } = await supabase.rpc('submit_claim', {
      p_item_id: id,
      p_identifying_detail: detail,
    })

    setSubmitting(false)

    if (error) {
      console.error(error)
      setErrorMessage('Sorry, your claim could not be sent. Please check it and try again.')
      return
    }

    // data is the claim reference (the new claim's id)
    setClaimReference(data)
  }

  // Copies the claim reference to the clipboard
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(claimReference)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error(error)
    }
  }

  if (loadingItem) {
    return <p className="board-message">Loading...</p>
  }

  // The item does not exist, or is no longer unclaimed
  if (!item || item.status !== 'unclaimed') {
    return (
      <div className="detail-message">
        <title>Firefly Finds - Item Unavailable</title>
        <h1>This item can't be claimed</h1>
        <p>It may not exist, or it may already have been claimed.</p>
        <Link to="/board" className="back-link">← Back to found items</Link>
      </div>
    )
  }

  // Success screen, shown once the claim has been saved
  if (claimReference) {
    return (
      <div className="post-success">
        <title>Firefly Finds - Claim Sent</title>
        <h1>Claim sent!</h1>
        <p>The finder will review your claim. Your claim reference is:</p>
        <p className="finder-code claim-reference">{claimReference}</p>
        <div>
          <button type="button" className="copy-button" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy reference'}
          </button>
        </div>
        <p>Keep this reference. You will need it to check what happens to your claim.</p>
        <Link to="/claim-status" className="glow-button claim-link">
          Check claim status
        </Link>
        <Link to="/board" className="back-link">← Back to found items</Link>
      </div>
    )
  }

  return (
    <>
      <title>{`Firefly Finds - Claim ${item.name}`}</title>

      <h1>Claim this item</h1>
      <p className="board-message">You are claiming: <strong>{item.name}</strong></p>

      <form className="post-form" onSubmit={handleSubmit}>
        <label htmlFor="claim-detail">
          Describe a detail only the true owner would know
        </label>
        <textarea
          id="claim-detail"
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
          maxLength={500}
          rows={5}
          required
        />
        <p className="form-note">
          Please do not include names or contact details. Describe the item only, for example a mark, a sticker or something inside.
        </p>

        {errorMessage && <p className="form-error">{errorMessage}</p>}

        <button type="submit" className="glow-button" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send claim'}
        </button>

        <Link to={`/item/${item.id}`} className="back-link">← Back to the item</Link>
      </form>
    </>
  )
}

export default ClaimItem