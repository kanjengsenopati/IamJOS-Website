import React, { useState } from 'react'
import { useHomepageConfig } from '@/features/homepage/hooks/useHomepage'
import { usePostList } from '@/features/posts/hooks/usePosts'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { publicApiClient } from '@/api/client'

interface FaqData {
  id: number
  question: string
  answer: string
}

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const { data: homepageConfig, isLoading: isLoadingHomepage } = useHomepageConfig()
  const { data: posts, isLoading: isLoadingPosts } = usePostList()
  
  // Fetch FAQs
  const { data: faqs, isLoading: isLoadingFaqs } = useQuery({
    queryKey: ['faqs'],
    queryFn: () =>
      publicApiClient
        .get<{ success: boolean; data: FaqData[] }>('/faqs')
        .then((res) => res.data.data),
  })

  if (isLoadingHomepage || isLoadingPosts) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 to-indigo-100 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            {homepageConfig?.hero_title || 'IamJOS - Integrated Management of Journal System'}
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto">
            {homepageConfig?.hero_subtitle || 'Platform manajemen jurnal ilmiah modern dengan teknologi AI untuk publikasi berkualitas tinggi'}
          </p>
          {homepageConfig?.hero_cta_label && (
            <Link
              to={homepageConfig.hero_cta_url || '/'}
              className="inline-block bg-blue-600 text-white font-semibold py-4 px-8 rounded-xl text-lg hover:bg-blue-700 transition-colors shadow-lg"
            >
              {homepageConfig.hero_cta_label}
            </Link>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Fitur Unggulan IamJOS
            </h2>
            <p className="text-lg text-gray-600">
              Teknologi terdepan untuk manajemen jurnal ilmiah yang profesional
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {homepageConfig?.feature_block_1_enabled && (
              <div className="text-center p-6 rounded-xl bg-blue-50 border border-blue-100">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {homepageConfig.feature_block_1_title}
                </h3>
                <p className="text-gray-600">
                  {homepageConfig.feature_block_1_desc}
                </p>
              </div>
            )}

            {homepageConfig?.feature_block_2_enabled && (
              <div className="text-center p-6 rounded-xl bg-green-50 border border-green-100">
                <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {homepageConfig.feature_block_2_title}
                </h3>
                <p className="text-gray-600">
                  {homepageConfig.feature_block_2_desc}
                </p>
              </div>
            )}

            {homepageConfig?.feature_block_3_enabled && (
              <div className="text-center p-6 rounded-xl bg-purple-50 border border-purple-100">
                <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {homepageConfig.feature_block_3_title}
                </h3>
                <p className="text-gray-600">
                  {homepageConfig.feature_block_3_desc}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Latest Articles Section - Premium Design */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 text-sm font-medium rounded-full mb-4">
              📰 Latest Updates
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Berita & Pengumuman Terbaru
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Dapatkan informasi terkini tentang sistem IamJOS, perkembangan dunia publikasi ilmiah, 
              dan panduan terbaru untuk peneliti dan penulis.
            </p>
          </div>

          {/* Featured Articles Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {posts?.data?.slice(0, 3).map((post, index) => (
              <article 
                key={post.id} 
                className={`group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 ${
                  index === 0 ? 'lg:col-span-2 lg:row-span-2' : ''
                }`}
              >
                {/* Card Header with Category Badge */}
                <div className="relative p-6 pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        index === 0 
                          ? 'bg-blue-100 text-blue-800' 
                          : index === 1 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {post.categories?.[0]?.name || 'Journal'}
                      </span>
                      {index === 0 && (
                        <span className="text-xs font-semibold px-3 py-1 bg-amber-100 text-amber-800 rounded-full">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {new Date(post.published_at || post.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </div>
                  </div>
                  
                  <h3 className={`font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors line-clamp-2 ${
                    index === 0 ? 'text-2xl md:text-3xl' : 'text-xl'
                  }`}>
                    <Link to={`/${post.slug}`} className="stretched-link">
                      {post.title}
                    </Link>
                  </h3>
                  
                  <p className={`text-gray-600 leading-relaxed mb-6 ${
                    index === 0 ? 'text-lg line-clamp-4' : 'text-base line-clamp-3'
                  }`}>
                    {post.meta_description || 
                     post.content?.replace(/<[^>]*>/g, '').substring(0, index === 0 ? 200 : 120) + '...' ||
                     'Baca selengkapnya untuk informasi lebih detail tentang topik ini.'}
                  </p>
                </div>

                {/* Card Footer */}
                <div className="px-6 pb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">
                          {post.author?.name?.charAt(0) || 'A'}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {post.author?.name || 'IamJOS Team'}
                        </p>
                        <p className="text-xs text-gray-500">Author</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {post.tags && post.tags.slice(0, index === 0 ? 3 : 2).map((tag) => (
                        <span key={tag.id} className="text-xs text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors px-2 py-1 rounded-md">
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Read More Button */}
                  <div className="mt-4">
                    <Link 
                      to={`/${post.slug}`}
                      className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm group-hover:gap-3 transition-all"
                    >
                      Baca Selengkapnya
                      <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </Link>
                  </div>
                </div>

                {/* Hover Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/0 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              </article>
            ))}
          </div>

          {/* Quick Access Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-8 rounded-2xl text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">📚</span>
                </div>
                <h3 className="text-xl font-bold">Panduan Penulis</h3>
              </div>
              <p className="text-blue-100 mb-6 leading-relaxed">
                Pelajari langkah-langkah lengkap untuk mengirimkan manuscript Anda dengan benar
              </p>
              <Link 
                to="/page/author-guidelines" 
                className="inline-flex items-center gap-2 text-white font-medium hover:gap-3 transition-all group-hover:underline"
              >
                Lihat Panduan
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
            
            <div className="bg-gradient-to-br from-green-500 to-green-600 p-8 rounded-2xl text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🔬</span>
                </div>
                <h3 className="text-xl font-bold">Peer Review</h3>
              </div>
              <p className="text-green-100 mb-6 leading-relaxed">
                Pahami proses review jurnal kami yang komprehensif dan transparan
              </p>
              <Link 
                to="/page/peer-review-policy" 
                className="inline-flex items-center gap-2 text-white font-medium hover:gap-3 transition-all group-hover:underline"
              >
                Pelajari Review
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
            
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-8 rounded-2xl text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🌐</span>
                </div>
                <h3 className="text-xl font-bold">Open Access</h3>
              </div>
              <p className="text-purple-100 mb-6 leading-relaxed">
                Ketahui kebijakan akses terbuka dan manfaatnya untuk penelitian
              </p>
              <Link 
                to="/page/open-access-policy" 
                className="inline-flex items-center gap-2 text-white font-medium hover:gap-3 transition-all group-hover:underline"
              >
                Baca Kebijakan
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>

          {/* View All Articles Button */}
          {posts?.data && posts.data.length > 3 && (
            <div className="text-center">
              <Link 
                to="/articles"
                className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group"
              >
                <span>Lihat Semua Artikel</span>
                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-gray-600">
              Pertanyaan yang sering diajukan tentang sistem IamJOS
            </p>
          </div>

          {isLoadingFaqs ? (
            <div className="flex justify-center">
              <LoadingSpinner size="md" />
            </div>
          ) : (
            <div className="space-y-4">
              {faqs?.slice(0, 6).map((faq) => (
                <div key={faq.id} className="border border-gray-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                    className="w-full px-6 py-4 text-left bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
                  >
                    <span className="font-medium text-gray-900">{faq.question}</span>
                    <svg
                      className={`w-5 h-5 text-gray-500 transition-transform ${
                        openFaq === faq.id ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openFaq === faq.id && (
                    <div className="px-6 py-4 bg-white">
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
              
              {faqs && faqs.length > 6 && (
                <div className="text-center mt-8">
                  <Link 
                    to="/faqs"
                    className="inline-block text-blue-600 font-medium hover:text-blue-700"
                  >
                    Lihat Semua FAQ →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Siap Mempublikasikan Penelitian Anda?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Bergabunglah dengan ribuan researcher yang telah mempercayai IamJOS untuk publikasi jurnal berkualitas tinggi.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/author-guidelines"
              className="inline-block bg-white text-blue-600 font-semibold py-3 px-6 rounded-xl hover:bg-gray-100 transition-colors"
            >
              Panduan Penulis
            </Link>
            <Link 
              to="/about-iamjos"
              className="inline-block border-2 border-white text-white font-semibold py-3 px-6 rounded-xl hover:bg-white hover:text-blue-600 transition-colors"
            >
              Pelajari Lebih Lanjut
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
