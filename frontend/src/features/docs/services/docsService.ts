import { apiClient, publicApiClient } from '@/api/client'

export type VersionStatus = 'current' | 'lts' | 'beta' | 'legacy'

export interface ProductVersionData {
  id: number
  version: string
  label: string
  status: VersionStatus
  is_default: boolean
  released_at: string | null
  summary_id: string | null
  summary_en: string | null
  changelog_id: string | null
  changelog_en: string | null
  download_url: string | null
  upgrade_guide_url: string | null
  sort_order: number
  is_published: boolean
  guides_count?: number
  created_at?: string
  updated_at?: string
}

export interface DocPageSummary {
  id: number
  slug: string
  title_id: string
  title_en: string | null
  sort_order: number
  is_published?: boolean
  content_id?: string | null
  content_en?: string | null
  guide_id?: number
  updated_at?: string
}

export interface DocGuideData {
  id: number
  version_id: number
  slug: string
  role_badge_id: string | null
  role_badge_en: string | null
  title_id: string
  title_en: string | null
  description_id: string | null
  description_en: string | null
  sort_order: number
  is_published?: boolean
  pages_count?: number
  first_page_slug?: string | null
  pages: DocPageSummary[]
}

export interface DocSearchResult {
  id: number
  version: string
  guide_slug: string
  guide_title_id: string
  guide_title_en: string | null
  page_slug: string
  title_id: string
  title_en: string | null
  excerpt_id: string
  excerpt_en: string
}

export interface DocsHubResponse {
  versions: ProductVersionData[]
  active_version: ProductVersionData | null
  guides: DocGuideData[]
  search_results: DocSearchResult[]
}

export interface DocsReaderResponse {
  versions: ProductVersionData[]
  active_version: ProductVersionData
  all_guides?: DocGuideData[]
  guide: Omit<DocGuideData, 'version_id' | 'sort_order' | 'pages'>
  pages: DocPageSummary[]
  page: DocPageSummary
  prev_page: { slug: string; title_id: string; title_en: string | null } | null
  next_page: { slug: string; title_id: string; title_en: string | null } | null
}

export const docsService = {
  // Public
  getPublicVersions: () =>
    publicApiClient
      .get<{ success: boolean; data: ProductVersionData[] }>('/versions')
      .then((r) => r.data.data),

  getPublicDocsHub: (version?: string, q?: string) =>
    publicApiClient
      .get<{ success: boolean; data: DocsHubResponse }>('/docs', {
        params: {
          version: version || undefined,
          q: q?.trim() || undefined,
        },
      })
      .then((r) => r.data.data),

  getPublicDocPage: (version: string, guide: string, page?: string) =>
    publicApiClient
      .get<{ success: boolean; data: DocsReaderResponse }>(
        page ? `/docs/${version}/${guide}/${page}` : `/docs/${version}/${guide}`,
      )
      .then((r) => r.data.data),

  // Admin Versions
  listVersions: () =>
    apiClient
      .get<{ success: boolean; data: ProductVersionData[] }>('/versions')
      .then((r) => r.data.data),

  createVersion: (payload: Partial<ProductVersionData>) =>
    apiClient
      .post<{ success: boolean; data: ProductVersionData }>('/versions', payload)
      .then((r) => r.data.data),

  updateVersion: (id: number, payload: Partial<ProductVersionData>) =>
    apiClient
      .put<{ success: boolean; data: ProductVersionData }>(`/versions/${id}`, payload)
      .then((r) => r.data.data),

  deleteVersion: (id: number) => apiClient.delete(`/versions/${id}`),

  cloneDocsToVersion: (
    targetVersionId: number,
    sourceVersionId: number,
    replaceExisting = false,
  ) =>
    apiClient
      .post<{ success: boolean; message: string; data: { cloned_guides: number; cloned_pages: number } }>(
        `/versions/${targetVersionId}/clone-docs`,
        {
          source_version_id: sourceVersionId,
          replace_existing: replaceExisting,
        },
      )
      .then((r) => r.data),

  // Admin Doc Guides
  listGuides: (versionId?: number) =>
    apiClient
      .get<{ success: boolean; data: DocGuideData[] }>('/doc-guides', {
        params: { version_id: versionId || undefined },
      })
      .then((r) => r.data.data),

  createGuide: (payload: Partial<DocGuideData>) =>
    apiClient
      .post<{ success: boolean; data: DocGuideData }>('/doc-guides', payload)
      .then((r) => r.data.data),

  updateGuide: (id: number, payload: Partial<DocGuideData>) =>
    apiClient
      .put<{ success: boolean; data: DocGuideData }>(`/doc-guides/${id}`, payload)
      .then((r) => r.data.data),

  deleteGuide: (id: number) => apiClient.delete(`/doc-guides/${id}`),

  // Admin Doc Pages
  createPage: (payload: Partial<DocPageSummary>) =>
    apiClient
      .post<{ success: boolean; data: DocPageSummary }>('/doc-pages', payload)
      .then((r) => r.data.data),

  updatePage: (id: number, payload: Partial<DocPageSummary>) =>
    apiClient
      .put<{ success: boolean; data: DocPageSummary }>(`/doc-pages/${id}`, payload)
      .then((r) => r.data.data),

  deletePage: (id: number) => apiClient.delete(`/doc-pages/${id}`),
}
