import { useState } from 'react'
import { X, Star, Send, CheckCircle } from 'lucide-react'
import { submitFeedback } from '../../services/feedbackService'
import { useAuth } from '../../context/AuthContext'

export default function FeedbackModal({ rideId, driverId, driverName, onClose }) {
  const { user } = useAuth()
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async () => {
    if (!rating || !user) return
    setLoading(true)
    try {
      await submitFeedback(rideId, user.uid, driverId, rating, comment)
      setDone(true)
      setTimeout(onClose, 1800)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const LABELS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent']

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl border border-slate-200/80">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-display font-bold text-lg text-slate-900">Rate Your Ride</h2>
          <button onClick={onClose}><X size={18} className="text-slate-400" /></button>
        </div>

        <div className="p-6">
          {done ? (
            <div className="text-center py-6">
              <CheckCircle size={40} className="text-emerald-500 mx-auto mb-3" />
              <p className="font-bold text-slate-900">Thanks for your feedback!</p>
            </div>
          ) : (
            <>
              <p className="text-center text-slate-500 text-sm mb-5">
                How was your ride with <strong>{driverName}</strong>?
              </p>

              {/* Star rating */}
              <div className="flex justify-center gap-2 mb-3">
                {[1,2,3,4,5].map(s => (
                  <button key={s}
                    onMouseEnter={() => setHoveredRating(s)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => setRating(s)}
                    className="text-4xl transition-transform hover:scale-110">
                    <Star size={30} className={(hoveredRating || rating) >= s ? 'fill-primary-400 text-primary-400' : 'text-slate-300'} aria-hidden="true" />
                  </button>
                ))}
              </div>
              <p className="text-center text-sm font-semibold text-primary-600 mb-5 h-5">
                {LABELS[hoveredRating || rating]}
              </p>

              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                rows={3}
                placeholder="Share your experience (optional)..."
                className="input resize-none text-sm mb-4"
              />

              <button onClick={handleSubmit} disabled={!rating || loading}
                className="btn btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
                {loading ? 'Submitting...' : <><Send size={15} /> Submit Feedback</>}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
