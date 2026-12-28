export default function EmptyState({ icon, title = 'Nothing here yet', desc = '', action, actionLabel }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center px-4">
      {icon && (
        <div className="w-12 h-12 bg-stone-100 dark:bg-stone-800 rounded-xl flex items-center justify-center mb-4 text-stone-400">
          {icon}
        </div>
      )}
      <p className="font-semibold text-stone-700 dark:text-stone-300 text-base">{title}</p>
      {desc && <p className="text-sm text-stone-400 mt-1.5 max-w-xs">{desc}</p>}
      {action && actionLabel && (
        <button onClick={action} className="btn btn-primary btn-sm mt-5">{actionLabel}</button>
      )}
    </div>
  )
}
