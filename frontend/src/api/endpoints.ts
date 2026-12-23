// API endpoint constants synchronized with backend/routes/api.php
export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },

  // Dashboard
  DASHBOARD_STATS: '/dashboard/stats',

  // Public Read-Only & Submission (used with publicApiClient whose baseURL is /api/public)
  PUBLIC: {
    MENU_BY_POSITION: (position: string) => `/menus/${position}`,
    PAGE_BY_SLUG: (slug: string) => `/pages/${slug}`,
    POSTS: '/posts',
    POST_BY_TYPE_SLUG: (type: string, slug: string) => `/posts/${type}/${slug}`,
    HOMEPAGE: '/homepage',
    SETTINGS: '/settings',
    FAQS: '/faqs',
    DEMO_REQUESTS: '/demo-requests',
  },

  // Users (admin+ / super_admin)
  USERS: '/users',
  USER: (id: number) => `/users/${id}`,
  USER_ROLE: (id: number) => `/users/${id}/role`,

  // Menus (admin+)
  MENUS: '/menus',
  MENU: (id: number) => `/menus/${id}`,
  MENU_ITEMS: (menuId: number) => `/menus/${menuId}/items`,
  MENU_ITEMS_REORDER: (menuId: number) => `/menus/${menuId}/items/reorder`,
  MENU_ITEM: (menuId: number, itemId: number) => `/menus/${menuId}/items/${itemId}`,
  MENU_ASSIGN_POSITION: (menuId: number) => `/menus/${menuId}/assign-position`,

  // Pages (editor+)
  PAGES: '/pages',
  PAGE: (id: number) => `/pages/${id}`,
  PAGE_PUBLISH: (id: number) => `/pages/${id}/publish`,
  PAGE_UNPUBLISH: (id: number) => `/pages/${id}/unpublish`,

  // Posts (editor+)
  POSTS: '/posts',
  POST: (id: number) => `/posts/${id}`,
  POST_PUBLISH: (id: number) => `/posts/${id}/publish`,
  POST_UNPUBLISH: (id: number) => `/posts/${id}/unpublish`,

  // Taxonomy (editor+ for list/create/update; admin+ for delete)
  CATEGORIES: '/categories',
  CATEGORY: (id: number) => `/categories/${id}`,
  TAGS: '/tags',
  TAG: (id: number) => `/tags/${id}`,

  // Media (editor+)
  MEDIA: '/media',
  MEDIA_ITEM: (id: number) => `/media/${id}`,

  // Homepage (admin+)
  HOMEPAGE: '/homepage',

  // Settings (super_admin only)
  SETTINGS: '/settings',

  // FAQs (editor+)
  FAQS: '/faqs',
  FAQ: (id: number) => `/faqs/${id}`,
  FAQS_REORDER: '/faqs/reorder',

  // Demo Requests Inbox (editor+)
  DEMO_REQUESTS: '/demo-requests',
  DEMO_REQUEST: (id: number) => `/demo-requests/${id}`,
} as const
