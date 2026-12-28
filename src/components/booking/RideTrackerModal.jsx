import { X } from 'lucide-react'

const STATUS_TEXT = {
  accepted: 'Your driver has accepted the ride.',
  arrived: 'Your driver has arrived at the pickup point.',
  ongoing: 'Your ride is in progress.',
}

export default function RideTrackerModal({ driver, status, onClose }) {
  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Ride status">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-semibold text-lg text-slate-900">Ride status</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded-lg hover:bg-slate-100">
            <X size={20} className="text-slate-500" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-700">{STATUS_TEXT[status] || 'Waiting for ride updates.'}</p>
          {driver && (
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center text-sm font-semibold text-primary-700">
                {driver.name?.[0]?.toUpperCase() || 'D'}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 text-sm">{driver.name}</p>
                <p className="text-xs text-slate-500 truncate">{driver.vehicle}</p>
              </div>
            </div>
          )}
          <p className="text-xs text-slate-500">Live driver location is not available yet. This screen shows the status of your ride.</p>
        </div>
      </div>
    </div>
  )
}
