// ClaimStatus.jsx - an owner enters their claim reference to see what happened to their claim.
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// What the owner is told for each status. None of these mention the finder.
const STATUS_MESSAGES = {
  pending:
    'Your claim is waiting for the finder to review it. Please check back soon.',
  approved:
    'Good news! Your claim was approved. Please take your claim reference to the camp office, or ask a camp leader, to collect your item.',
  declined:
    "Sorry, this claim wasn't approved. If you think this was a mistake, you can look for your item on the board and submit a new claim.",
}

function ClaimStatus() {
  const [reference, setReference] = useState('')   // what the owner types
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [result, setResult] = useState(null)       // the status and item name (null = nothing shown yet)

  // Runs when the owner submits their reference
  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setErrorMessage('')

    // Ask the database function for the status of the claim with this reference
    const { data, error } = await supabase.rpc('get_claim_status', {
      p_claim_reference: reference,
    })

    setLoading(false)

    if (error) {
      console.error(error)
      setErrorMessage('Sorry, something went wrong. Please try again.')
      return
    }

    // A wrong or invalid reference comes back as null: show an error and nothing else
    if (data === null) {
      setErrorMessage("We couldn't find a claim with that reference. Please check it and try again.")
      return
    }

    setResult(data) // data holds the status and the item's name
  }

  // Goes back to the reference box, e.g. to check another claim
  function handleReset() {
    setResult(null)
    setReference('')
    setErrorMessage('')
  }

  // Once we have a result, show it instead of the reference box
  if (result) {
    return (
      <div className="review-results short-screen">
        <title>Firefly Finds - Claim Status</title>

        <h1>Your claim</h1>
        <p className="board-message">
          Item: <strong>{result.item_name}</strong>
        </p>

        <p>
          <span className={`status-tag status-${result.status}`}>{result.status}</span>
        </p>

        {/* Look up the right message for this status in the list above */}
        <article className="claim-card">
          <p className="claim-detail">{STATUS_MESSAGES[result.status]}</p>
        </article>

        <button type="button" className="copy-button" onClick={handleReset}>
          Check another claim
        </button>
      </div>
    )
  }

  return (
    <div className="short-screen">
      <title>Firefly Finds - Claim Status</title>

      <h1>Check Claim Status</h1>
      <p className="board-message">
        Enter the claim reference you received when you sent your claim.
      </p>

      <form className="post-form" onSubmit={handleSubmit}>
        <label htmlFor="claim-reference">Your claim reference</label>
        <input
          id="claim-reference"
          type="text"
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          autoComplete="off"
          required
        />

        {errorMessage && <p className="form-error">{errorMessage}</p>}

        <button type="submit" className="glow-button" disabled={loading}>
          {loading ? 'Checking...' : 'Check status'}
        </button>
      </form>
      </div>
  )
}

export default ClaimStatus