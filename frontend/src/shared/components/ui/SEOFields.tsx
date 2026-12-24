interface Props {
  metaTitle: string
  metaDescription: string
  onMetaTitleChange: (v: string) => void
  onMetaDescriptionChange: (v: string) => void
}

export function SEOFields({
  metaTitle = '',
  metaDescription = '',
  onMetaTitleChange,
  onMetaDescriptionChange,
}: Props) {
  const safeMetaTitle = metaTitle ?? ''
  const safeMetaDescription = metaDescription ?? ''
  const titleCount = safeMetaTitle.length
  const descCount = safeMetaDescription.length
  const titleOverLimit = titleCount > 60
  const descOverLimit = descCount > 160

  return (
    <div className="space-y-4">
      {/* Meta Title */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-neutral-700">
            Meta Title
          </label>
          <span
            className={`text-xs font-medium tabular-nums ${
              titleOverLimit ? 'text-red-500' : 'text-neutral-400'
            }`}
          >
            {titleCount}/60
          </span>
        </div>
        <input
          type="text"
          value={metaTitle}
          onChange={(e) => onMetaTitleChange(e.target.value)}
          placeholder="Page title for search engines…"
          className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:border-transparent ${
            titleOverLimit
              ? 'border-red-300 focus:ring-red-400'
              : 'border-neutral-300 focus:ring-primary-500'
          }`}
        />
      </div>

      {/* Meta Description */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-neutral-700">
            Meta Description
          </label>
          <span
            className={`text-xs font-medium tabular-nums ${
              descOverLimit ? 'text-red-500' : 'text-neutral-400'
            }`}
          >
            {descCount}/160
          </span>
        </div>
        <textarea
          value={metaDescription}
          onChange={(e) => onMetaDescriptionChange(e.target.value)}
          placeholder="Brief description for search engine results…"
          rows={3}
          className={`w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:border-transparent ${
            descOverLimit
              ? 'border-red-300 focus:ring-red-400'
              : 'border-neutral-300 focus:ring-primary-500'
          }`}
        />
      </div>
    </div>
  )
}
