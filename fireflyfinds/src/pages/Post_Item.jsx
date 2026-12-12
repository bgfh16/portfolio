// Post_Item.jsx - the page where a finder posts a found item.
import { useState } from 'react'
import { CATEGORIES } from '../lib/categories' // the shared list of categories
import { supabase } from '../lib/supabaseClient' // our connection to Supabase

// Allowed photo types and the file ending we give each one when saving.
// These match the types the Supabase bucket accepts.
const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

function Post_Item() {
  // Each useState remembers what the finder has typed in one field.
  // [current value, function that changes it] = useState(starting value)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [locationFound, setLocationFound] = useState('')
  const [dateFound, setDateFound] = useState('')
  const [photoFile, setPhotoFile] = useState(null) // the photo the finder picked (null = none)

  // Extra state for the saving process
  const [loading, setLoading] = useState(false)       // true while we wait for Supabase
  const [errorMessage, setErrorMessage] = useState('') // text shown if saving fails
  const [finderCode, setFinderCode] = useState('')     // the private code, set after a successful post

  // Remembers whether the code was just copied, so the button can say "Copied!"
  const [copied, setCopied] = useState(false)

  // Event handler: copies the finder code to the device's clipboard.
  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(finderCode)
      setCopied(true)
      // After 2 seconds, change the button text back
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      // Copying can be blocked by some browsers, so the finder can still copy it by hand
      console.error(error)
    }
  }

  // Event handler: clears the form and goes back to it for a new item.
  function handlePostAnother() {
    setName('')
    setDescription('')
    setCategory('')
    setLocationFound('')
    setDateFound('')
    setPhotoFile(null)
    setErrorMessage('')
    setFinderCode('') // an empty code means the form is shown again
    setCopied(false)
  }

  // Event handler: runs when the finder picks (or clears) a photo.
  function handlePhotoChange(event) {
    const file = event.target.files[0] // the first (and only) chosen file

    // No file chosen (e.g. they cancelled): clear the photo
    if (!file) {
      setPhotoFile(null)
      return
    }

    // Only accept the image types we allow
    if (!ALLOWED_TYPES[file.type]) {
      setErrorMessage('Please choose a JPEG, PNG or WebP image.')
      setPhotoFile(null)
      event.target.value = '' // empties the file box
      return
    }

    // Stop files over 5 MB (the bucket also enforces this)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('That photo is too big. Please choose one under 5 MB.')
      setPhotoFile(null)
      event.target.value = ''
      return
    }

    setErrorMessage('')
    setPhotoFile(file)
  }

  // Event handler: runs when the form is submitted.
    async function handleSubmit(event) {
    event.preventDefault() // stops the browser reloading the page
    setLoading(true)
    setErrorMessage('')

    // Upload the photo first (if there is one) and get its public link
    let photoUrl = null
    if (photoFile) {
      // Random file name so names never clash or can be guessed
      const fileName = `${crypto.randomUUID()}.${ALLOWED_TYPES[photoFile.type]}`

      const { error: uploadError } = await supabase.storage
        .from('item-photos')
        .upload(fileName, photoFile, { contentType: photoFile.type })

      if (uploadError) {
        setLoading(false)
        setErrorMessage('Sorry, the photo could not be uploaded. Please try again.')
        console.error(uploadError)
        return
      }

      // Ask Supabase for the photo's public web address
      const { data: urlData } = supabase.storage.from('item-photos').getPublicUrl(fileName)
      photoUrl = urlData.publicUrl
    }

    // Call the post_item database function we created in Supabase.
    // The p_ names must match the function's inputs exactly.
    const { data, error } = await supabase.rpc('post_item', {
      p_name: name,
      p_description: description,
      p_category: category,
      p_location_found: locationFound,
      p_date_found: dateFound,
      p_photo_url: photoUrl, // null when no photo was chosen
    })

    setLoading(false)

    if (error) {
      // Show a friendly message and keep the technical detail in the console only
      setErrorMessage('Sorry, the item could not be posted. Please check the details and try again.')
      console.error(error)
      return
    }

    // data is the finder code returned by the function
    setFinderCode(data)
  }

  // Conditional rendering: once we have a finder code, show this success screen instead of the form.
  // The code is shown here once and cannot be read back later.
  if (finderCode) {
    return (
      <div className="post-success">
        <title>Firefly Finds - Item Posted</title>
        <h1>Item posted!</h1>
        <p>Your private finder code is:</p>
        <p className="finder-code">{finderCode}</p>
        <div>
          <button type="button" className="copy-button" onClick={handleCopyCode}>
            {copied ? 'Copied!' : 'Copy code'}
          </button>
        </div>
        <p>
          Save this code now. You need it to review claims on your item, and it
          cannot be shown again.
        </p>
        <button type="button" className="glow-button" onClick={handlePostAnother}>
          Post another item
        </button>
      </div>
    )
  }

  return (
    <>
      <title>Firefly Finds - Post a Found Item</title>

      <h1>Post a Found Item</h1>

      <form className="post-form" onSubmit={handleSubmit}>
        <label htmlFor="item-name">Item name</label>
        <input
          id="item-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          required
        />

        <label htmlFor="item-description">Description</label>
        <textarea
          id="item-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={1000}
          rows={4}
          required
        />

        <label htmlFor="item-category">Category</label>
        <select
          id="item-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          required
        >
          <option value="">Choose a category</option>
          {/* map turns each category in the list into an <option> */}
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <label htmlFor="item-location">Where was it found?</label>
        <input
          id="item-location"
          type="text"
          value={locationFound}
          onChange={(event) => setLocationFound(event.target.value)}
          maxLength={200}
          required
        />

        <label htmlFor="item-date">Date found</label>
        <input
          id="item-date"
          type="date"
          value={dateFound}
          onChange={(event) => setDateFound(event.target.value)}
          required
        />

<label htmlFor="item-photo">Photo (optional)</label>
        <input
          id="item-photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhotoChange}
        />
        <p className="form-note">
          Please do not include people in the photo. Only photograph the item itself.
        </p>

        {/* Only shown when errorMessage is not empty */}
        {errorMessage && <p className="form-error">{errorMessage}</p>}

        <button type="submit" className="glow-button" disabled={loading}>
        {loading ? 'Posting...' : 'Post item'}
        </button>
      </form>
    </>
  )
}

export default Post_Item