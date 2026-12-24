import { apiClient, publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'

export interface FooterPartnerItem {
  name: string
  logo_url: string
  link_url: string
  enabled: boolean
}

export interface SiteSettingsData {
  site_name: string
  site_logo_url: string
  site_tagline: string
  site_tagline_en: string
  site_description: string
  site_description_en: string
  contact_email: string
  footer_copyright: string
  footer_copyright_en: string
  maintenance_mode: boolean
  maintenance_message: string
  maintenance_message_en: string
  header_cta_label: string
  header_cta_label_en: string
  header_cta_url: string
  footer_platform_title: string
  footer_platform_title_en: string
  footer_publications_title: string
  footer_publications_title_en: string
  footer_disclaimer: string
  footer_disclaimer_en: string
  footer_partners_title: string
  footer_partners_title_en: string
  footer_partners: FooterPartnerItem[]
  updated_at?: string | null
}

export const DEFAULT_FOOTER_PARTNERS: FooterPartnerItem[] = [
  { name: '', logo_url: '', link_url: '', enabled: true },
  { name: '', logo_url: '', link_url: '', enabled: true },
  { name: '', logo_url: '', link_url: '', enabled: true },
  { name: '', logo_url: '', link_url: '', enabled: true },
]

export const EMPTY_SITE_SETTINGS: SiteSettingsData = {
  site_name: '',
  site_logo_url: '',
  site_tagline: '',
  site_tagline_en: '',
  site_description: '',
  site_description_en: '',
  contact_email: '',
  footer_copyright: '',
  footer_copyright_en: '',
  maintenance_mode: false,
  maintenance_message: '',
  maintenance_message_en: '',
  header_cta_label: '',
  header_cta_label_en: '',
  header_cta_url: '/#demonstration',
  footer_platform_title: '',
  footer_platform_title_en: '',
  footer_publications_title: '',
  footer_publications_title_en: '',
  footer_disclaimer: '',
  footer_disclaimer_en: '',
  footer_partners_title: '',
  footer_partners_title_en: '',
  footer_partners: DEFAULT_FOOTER_PARTNERS,
}

export const settingsService = {
  get: () =>
    apiClient
      .get<{ success: boolean; data: SiteSettingsData }>(ENDPOINTS.SETTINGS)
      .then((r) => r.data.data),

  update: (payload: Partial<SiteSettingsData>) =>
    apiClient
      .put<{ success: boolean; data: SiteSettingsData; message: string }>(
        ENDPOINTS.SETTINGS,
        payload,
      )
      .then((r) => r.data.data),

  getPublic: () =>
    publicApiClient
      .get<{ success: boolean; data: SiteSettingsData }>(ENDPOINTS.PUBLIC.SETTINGS)
      .then((r) => r.data.data),
}
