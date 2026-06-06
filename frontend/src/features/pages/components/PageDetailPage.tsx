import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/api/client'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'

interface PageData {
  id: number
  title: string
  slug: string
  content: string
  meta_description?: string
  created_at: string
  updated_at: string
}

export default function PageDetailPage() {
  const { slug } = useParams<{ slug: string }>()

  const { data: page, isLoading, error } = useQuery({
    queryKey: ['page', slug],
    queryFn: () =>
      apiClient
        .get<{ success: boolean; data: PageData }>(`/pages/${slug}`)
        .then((res) => res.data.data),
    enabled: !!slug,
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Page Not Found</h1>
          <p className="text-gray-600">The page you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            {page.title}
          </h1>
          {page.meta_description && (
            <p className="text-xl text-blue-100 max-w-3xl">
              {page.meta_description}
            </p>
          )}
          <div className="mt-6 text-sm text-blue-200">
            Last updated: {new Date(page.updated_at).toLocaleDateString('id-ID', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-8 py-12">
            <div 
              className="prose prose-lg max-w-none
                         prose-headings:text-gray-900 prose-headings:font-bold
                         prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl
                         prose-p:text-gray-600 prose-p:leading-relaxed
                         prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
                         prose-strong:text-gray-900 prose-strong:font-semibold
                         prose-ul:text-gray-600 prose-ol:text-gray-600
                         prose-li:my-1
                         prose-code:bg-gray-100 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-sm
                         prose-blockquote:border-blue-500 prose-blockquote:bg-blue-50 prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:rounded-lg
                         prose-table:border-collapse prose-th:bg-gray-50 prose-th:border prose-td:border prose-th:px-4 prose-th:py-2 prose-td:px-4 prose-td:py-2"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
