// ReviewClaims.jsx - a finder enters their private code to see the claims on their item.
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function ReviewClaims() {
  const [code, setCode] = useState('')            // what the finder types
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [busyClaimId, setBusyClaimId] = useState(null) // the claim being decided right now (null = none)
  const [result, setResult] = useState(null)      // the item and its claims (null = nothing shown yet)

  // Runs when the finder submits their code
  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setErrorMessage('')

    // Ask the database function for the claims on the item that matches this code
    const { data, error } = await supabase.rpc('get_claims_for_item', {
      p_finder_code: code,
    })

    setLoading(false)

    if (error) {
      console.error(error)
      setErrorMessage('Sorry, something went wrong. Please try again.')
      return
    }

    // A wrong code comes back as null: show a clear error and nothing else
    if (data === null) {
      setErrorMessage("That code isn't right. Please check it and try again.")
      return
    }

    setResult(data) // data holds item_name, item_status and the claims list
  }

  // Runs when the finder clicks Approve or Decline on a claim
  async function handleDecision(claimId, decision) {
    setBusyClaimId(claimId) // disables that claim's buttons while we wait
    setErrorMessage('')

    // Ask the decide_claim function to do it. The finder code is the key.
    const { data, error } = await supabase.rpc('decide_claim', {
      p_finder_code: code,
      p_claim_id: claimId,
      p_decision: decision,
    })

    // data is false when the function refused (for example, the claim was already decided)
    if (error || data !== true) {
      if (error) console.error(error)
      setErrorMessage('Sorry, that could not be saved. Please try again.')
      setBusyClaimId(null)
      return
    }

    // It worked: load the claims again so the page shows the new statuses
    const { data: fresh, error: reloadError } = await supabase.rpc('get_claims_for_item', {
      p_finder_code: code,
    })

    if (reloadError || fresh === null) {
      if (reloadError) console.error(reloadError)
      setErrorMessage('Saved, but we could not refresh the list. Please review the item again.')
    } else {
      setResult(fresh)
    }
    setBusyClaimId(null)
  }

  // Goes back to the code box, e.g. to look at a different item
  function handleReset() {
    setResult(null)
    setCode('')
    setErrorMessage('')
  }

  // Turns a stored date into something readable, e.g. "21 November 2026"
  function formatDate(value) {
    return new Date(value).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  // Conditional rendering: once we have a result, show the claims instead of the code box
  if (result) {
    return (
      <div className="review-results">
        <title>Firefly Finds - Your Item's Claims</title>

        <h1>Claims on your item</h1>
        <p className="board-message">
          Item: <strong>{result.item_name}</strong>
        </p>

        {/* Shown once a claim on this item has been approved */}
        {result.item_status === 'claimed' && (
          <p className="board-message">This item has been marked as claimed.</p>
        )}

        {errorMessage && <p className="form-error board-message">{errorMessage}</p>}

        {/* An item with no claims yet gives an empty list */}
        {result.claims.length === 0 && (
          <p className="board-message">No claims yet. Check back later!</p>
        )}

        {/* map turns each claim into a card */}
        {result.claims.map((claim) => (
          <article key={claim.id} className="claim-card">
            <p className="claim-detail">{claim.identifying_detail}</p>
            <div className="claim-meta">
              <span>Submitted {formatDate(claim.date_submitted)}</span>
              <span className={`status-tag status-${claim.status}`}>{claim.status}</span>
            </div>
            {/* Approve and Decline only show while the claim is pending and the item is still unclaimed */}
            {claim.status === 'pending' && result.item_status === 'unclaimed' && (
              <div className="claim-actions">
                <button
                  type="button"
                  className="glow-button"
                  disabled={busyClaimId === claim.id}
                  onClick={() => handleDecision(claim.id, 'approved')}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="decline-button"
                  disabled={busyClaimId === claim.id}
                  onClick={() => handleDecision(claim.id, 'declined')}
                >
                  Decline
                </button>
              </div>
            )}
          </article>
        ))}

        <button type="button" className="copy-button" onClick={handleReset}>
          Review a different item
        </button>
      </div>
    )
  }

  return (
    <div className="short-screen">
      <title>Firefly Finds - Review Claims</title>

      <h1>Review Claims</h1>
      <p className="board-message">
        Enter the private finder code you received when you posted your item.
      </p>

      <form className="post-form" onSubmit={handleSubmit}>
        <label htmlFor="finder-code">Your private finder code</label>
        <input
          id="finder-code"
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="FF-XXXXXXXXXXXX"
          autoComplete="off"
          required
        />

        {errorMessage && <p className="form-error">{errorMessage}</p>}

        <button type="submit" className="glow-button" disabled={loading}>
          {loading ? 'Checking...' : 'Show my claims'}
        </button>
      </form>
      </div>
  )
}

export default ReviewClaims