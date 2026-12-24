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
    <div className="space-y-5">
      {/* Meta Title */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
            Judul Meta (SEO)
          </label>
          <span
            className={`text-xs font-semibold tabular-nums tracking-[-0.015em] ${
              titleOverLimit ? 'text-red-600' : 'text-slate-600'
            }`}
          >
            {titleCount}/60
          </span>
        </div>
        <input
          type="text"
          value={safeMetaTitle}
          onChange={(e) => onMetaTitleChange(e.target.value)}
          placeholder="Judul halaman untuk mesin pencari…"
          className={`input ${
            titleOverLimit
              ? 'border-red-300 focus:ring-red-500'
              : ''
          }`}
        />
      </div>

      {/* Meta Description */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
            Deskripsi Meta (SEO)
          </label>
          <span
            className={`text-xs font-semibold tabular-nums tracking-[-0.015em] ${
              descOverLimit ? 'text-red-600' : 'text-slate-600'
            }`}
          >
            {descCount}/160
          </span>
        </div>
        <textarea
          value={safeMetaDescription}
          onChange={(e) => onMetaDescriptionChange(e.target.value)}
          placeholder="Deskripsi singkat untuk hasil pencarian…"
          rows={3}
          className={`input resize-none ${
            descOverLimit
              ? 'border-red-300 focus:ring-red-500'
              : ''
          }`}
        />
      </div>
    </div>
  )
}
