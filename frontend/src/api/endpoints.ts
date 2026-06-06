// API endpoint constants
export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  // Dashboard
  DASHBOARD: '/dashboard',
  DASHBOARD_STATS: '/dashboard/stats',
  // Posts (public)
  POSTS: '/posts',
  POST: (slug: string) => `/posts/${slug}`,
  // Posts (admin)
  ADMIN_POSTS: '/admin/posts',
  ADMIN_POST: (id: number) => `/admin/posts/${id}`,
  ADMIN_POST_PUBLISH: (id: number) => `/admin/posts/${id}/publish`,
  ADMIN_POST_REVISIONS: (id: number) => `/admin/posts/${id}/revisions`,
  ADMIN_POST_RESTORE: (id: number, revId: number) => `/admin/posts/${id}/revisions/${revId}/restore`,
  // Pages (public)
  PAGE: (slug: string) => `/pages/${slug}`,
  // Pages (admin)
  ADMIN_PAGES: '/admin/pages',
  ADMIN_PAGE: (id: number) => `/admin/pages/${id}`,
  ADMIN_PAGE_PUBLISH: (id: number) => `/admin/pages/${id}/publish`,
  ADMIN_PAGE_REVISIONS: (id: number) => `/admin/pages/${id}/revisions`,
  // Media
  ADMIN_MEDIA: '/admin/media',
  ADMIN_MEDIA_UPLOAD: '/admin/media/upload',
  ADMIN_MEDIA_ITEM: (id: number) => `/admin/media/${id}`,
  // Categories
  CATEGORIES: '/categories',
  CATEGORY_POSTS: (slug: string) => `/categories/${slug}/posts`,
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_CATEGORY: (id: number) => `/admin/categories/${id}`,
  // Tags
  TAGS: '/tags',
  TAG_POSTS: (slug: string) => `/tags/${slug}/posts`,
  ADMIN_TAGS: '/admin/tags',
  ADMIN_TAG: (id: number) => `/admin/tags/${id}`,
  // Comments
  POST_COMMENTS: (id: number) => `/posts/${id}/comments`,
  ADMIN_COMMENTS: '/admin/comments',
  ADMIN_COMMENT_APPROVE: (id: number) => `/admin/comments/${id}/approve`,
  ADMIN_COMMENT_SPAM: (id: number) => `/admin/comments/${id}/spam`,
  ADMIN_COMMENT_TRASH: (id: number) => `/admin/comments/${id}/trash`,
  ADMIN_COMMENT_DELETE: (id: number) => `/admin/comments/${id}`,
  // Users
  ADMIN_USERS: '/admin/users',
  ADMIN_USER: (id: number) => `/admin/users/${id}`,
  ADMIN_USER_ROLE: (id: number) => `/admin/users/${id}/role`,
  PROFILE: '/profile',
  // Settings
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_SETTING: (key: string) => `/admin/settings/${key}`,
  // Search
  SEARCH: '/search',
  // Themes
  ADMIN_THEMES: '/admin/themes',
  ADMIN_THEME_ACTIVATE: (id: number) => `/admin/themes/${id}/activate`,
  ADMIN_THEME: (id: number) => `/admin/themes/${id}`,
  // Plugins
  ADMIN_PLUGINS: '/admin/plugins',
  ADMIN_PLUGIN_ACTIVATE: (id: number) => `/admin/plugins/${id}/activate`,
  ADMIN_PLUGIN_DEACTIVATE: (id: number) => `/admin/plugins/${id}/deactivate`,
  ADMIN_PLUGIN: (id: number) => `/admin/plugins/${id}`,
  // Export/Import
  ADMIN_EXPORT: '/admin/export',
  ADMIN_IMPORT: '/admin/import',
  ADMIN_BACKUP: '/admin/backup',
} as const
