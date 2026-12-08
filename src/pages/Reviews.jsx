
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getUserArchive,
  submitReview,
  getReviews,
  deleteReview,
} from '../services/api'

function Reviews() {
  const { user } = useAuth()

  const [mediaItems, setMediaItems] = useState([])
  const [reviews, setReviews] = useState([])
  const [selectedMedia, setSelectedMedia] = useState('')
  const [rating, setRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const archiveData = await getUserArchive(user.id)
setMediaItems(archiveData)

const reviewData = await getReviews()
setReviews(reviewData)
      } catch (error) {
        window.alert(error.message)
      } finally {
        setLoading(false)
      }
    }

    if (user?.id) {
      loadData()
    }
  }, [user?.id])

  async function handleSubmit(event) {
    event.preventDefault()

    if (!selectedMedia || rating === 0 || !reviewText.trim()) {
      window.alert('Please select media, give a rating, and write a review.')
      return
    }

    try {
      await submitReview({
        userId: user.id,
        mediaId: selectedMedia,
        rating,
        reviewText,
      })

      window.alert('Review submitted successfully!')

      setRating(0)
      setReviewText('')
      setSelectedMedia('')

      const updatedReviews = await getReviews()
      setReviews(updatedReviews)
    } catch (error) {
      window.alert(error.message)
    }
  }


  async function handleDelete(reviewId) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this review?'
    )

    if (!confirmDelete) return

    try {
      await deleteReview(reviewId, user.id)

      window.alert('Review deleted successfully!')

      const updatedReviews = await getReviews()
      setReviews(updatedReviews)

    } catch (error) {
      window.alert(error.message)
    }
  }


  if (loading) {
    return <div className="reviews-page">Loading reviews...</div>
  }

  return (
    <div className="reviews-page">
      <h1 className="reviews-title">REVIEWS</h1>
      <p className="reviews-subtitle">
  Share your thoughts on movies, books, and music.
</p>

      <form className="review-form" onSubmit={handleSubmit}>
        <h2>Write a Review</h2>

        <label>Select Media</label>

        <select
        className="review-select"
          value={selectedMedia}
          onChange={(event) => setSelectedMedia(event.target.value)}
        >
          <option value="">Choose an item</option>

          {mediaItems.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>

        <h3 className="review-rating-title">Give a Rating</h3>

        <div className="review-stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              style={{
                color: star <= rating ? '#f5b301' : '#999',
                fontSize: '28px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          className="review-textarea"
          placeholder="Write your thoughts here..."
          value={reviewText}
          onChange={(event) => setReviewText(event.target.value)}
          rows="5"
        />

        <button className="review-submit-button" type="submit">
  SUBMIT REVIEW
</button>
      </form>

      <h2 className="community-title">Community Reviews</h2>

      {reviews.length === 0 ? (
        <p>No reviews submitted yet.</p>
      ) : (
        reviews.map((review) => (
          <div className="review-card" key={review.id}>
            <h3 className="review-media-title">{review.title}</h3>
            <p className="review-username">By: {review.username}</p>

            <p style={{ color: '#f5b301' }}>
              {'★'.repeat(review.rating)}
              {'☆'.repeat(5 - review.rating)}
            </p>

            <p className="review-content">{review.review_text}</p>
            {review.user_id === user.id && (
  <button
  className="review-delete-button"
    type="button"
    onClick={() => handleDelete(review.id)}
  >
    DELETE REVIEW
  </button>
)}
          </div>
        ))
      )}
    </div>
  )
}

export default Reviews
