#!/usr/bin/env node
/**
 * WordPress-like CMS - Demo Backend Server (Full Persisted CRUD)
 *
 * Provides full persisted local JSON storage for all 10 Admin Sidebar modules
 * plus public read-only endpoints for the IamJOS frontend.
 */

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'demo-secret-key';

const HOMEPAGE_CONFIG_PATH = path.join(__dirname, 'homepage-config.json');
const DB_PATH = path.join(__dirname, 'cms-demo-db.json');
const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugify(str = '') {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-') || `item-${Date.now()}`;
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

function paginate(list, pageParam, perPage = 15) {
  const page = Math.max(1, parseInt(pageParam, 10) || 1);
  const total = list.length;
  const last_page = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;
  const data = list.slice(start, start + perPage);
  return {
    data,
    meta: {
      current_page: page,
      last_page,
      per_page: perPage,
      total,
      from: total === 0 ? 0 : start + 1,
      to: Math.min(start + perPage, total),
    },
  };
}

// ── Default Seed Data ────────────────────────────────────────────────────────

const defaultHomepage = {
  id: 1,
  hero_eyebrow: 'Scholarly Publishing Infrastructure',
  hero_title: 'Structured Infrastructure for Scholarly Publishing.',
  hero_subtitle:
    'A modern technology foundation designed to support academic journal management, structured editorial workflows, and institutional publishing operations.',
  hero_cta_label: 'Explore Platform Capabilities',
  hero_cta_url: '#capabilities',
  hero_secondary_cta_label: 'Request Demonstration',
  hero_secondary_cta_url: '#demonstration',
  hero_bg_preset: 'dark_blueprint',
  hero_bg_image_id: null,
  hero_bg_image_url: '',
  hero_grid_opacity: 65,
  hero_overlay_opacity: 72,
  hero_show_focus_panel: true,
  hero_text_animation: 'fade_up',
  hero_text_animation_speed: 'normal',

  feature_block_1_enabled: true,
  feature_block_1_icon_id: null,
  feature_block_1_title: 'Easy to Use',
  feature_block_1_desc: 'Manage your content with a simple, intuitive interface designed for everyone.',

  feature_block_2_enabled: true,
  feature_block_2_icon_id: null,
  feature_block_2_title: 'Powerful Features',
  feature_block_2_desc: 'Advanced page builder, media management, and multi-user collaboration.',

  feature_block_3_enabled: true,
  feature_block_3_icon_id: null,
  feature_block_3_title: 'Fully Customizable',
  feature_block_3_desc: 'Tailor every aspect of your website to match your brand and needs.',

  builder_layout: null,
  updated_at: new Date().toISOString(),
};

const defaultDb = {
  users: [
    {
      id: 1,
      name: 'Super Admin',
      email: 'admin@cms.local',
      password: 'password',
      roles: ['super_admin'],
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 2,
      name: 'Managing Editor',
      email: 'editor@cms.local',
      password: 'password',
      roles: ['editor'],
      is_active: true,
      created_at: '2024-01-05T00:00:00Z',
      updated_at: '2024-01-05T00:00:00Z',
    },
  ],
  categories: [
    { id: 1, name: 'General', slug: 'general', description: 'Artikel umum dan informasi dasar platform.' },
    { id: 2, name: 'Technology', slug: 'technology', description: 'Arsitektur, infrastruktur, dan inovasi sistem jurnal.' },
    { id: 3, name: 'Editorial', slug: 'editorial', description: 'Tata kelola redaksi dan alur peer-review.' },
  ],
  tags: [
    { id: 1, name: 'Welcome', slug: 'welcome', description: 'Pengantar dan informasi awal.' },
    { id: 2, name: 'News', slug: 'news', description: 'Kabar dan pengumuman terbaru.' },
    { id: 3, name: 'Update', slug: 'update', description: 'Catatan rilis dan pembaruan fitur.' },
  ],
  pages: [
    {
      id: 1,
      title: 'About Us',
      slug: 'about-us',
      content: '<h1>About Our Institution</h1><p>Structured scholarly publishing infrastructure.</p>',
      builder_layout: null,
      status: 'published',
      meta_title: 'About Us - IamJOS',
      meta_description: 'Learn more about our scholarly publishing infrastructure and mission.',
      author: { id: 1, name: 'Super Admin' },
      published_at: '2024-01-01T00:00:00Z',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 2,
      title: 'Editorial Policy',
      slug: 'editorial-policy',
      content: '<h1>Editorial Policy</h1><p>Transparent peer-review and publishing standards.</p>',
      builder_layout: null,
      status: 'published',
      meta_title: 'Editorial Policy - IamJOS',
      meta_description: 'Institutional governance and peer-review guidelines.',
      author: { id: 1, name: 'Super Admin' },
      published_at: '2024-01-02T00:00:00Z',
      created_at: '2024-01-02T00:00:00Z',
      updated_at: '2024-01-02T00:00:00Z',
    },
  ],
  posts: [
    {
      id: 1,
      type: 'blog',
      title: 'Welcome to Our Blog',
      slug: 'welcome-to-our-blog',
      content: '<h1>Welcome!</h1><p>This is our first scholarly publishing blog post.</p>',
      meta_title: 'Welcome to Our Blog',
      meta_description: 'Pengantar infrastruktur penerbitan ilmiah dan pembaruan platform IamJOS.',
      status: 'published',
      featured_image: null,
      author: { id: 1, name: 'Super Admin' },
      categories: [{ id: 1, name: 'General', slug: 'general' }],
      tags: [{ id: 1, name: 'Welcome', slug: 'welcome' }],
      event_start_date: null,
      event_end_date: null,
      event_location: null,
      published_at: '2024-01-01T00:00:00Z',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 2,
      type: 'news',
      title: 'Company News Update',
      slug: 'company-news-update',
      content: '<h1>Latest News</h1><p>Here are the latest updates on our publishing ecosystem.</p>',
      meta_title: 'Company News Update',
      meta_description: 'Pembaruan resmi seputar pengembangan ekosistem dan rilis platform IamJOS.',
      status: 'published',
      featured_image: null,
      author: { id: 1, name: 'Super Admin' },
      categories: [{ id: 2, name: 'Technology', slug: 'technology' }],
      tags: [{ id: 2, name: 'News', slug: 'news' }],
      event_start_date: null,
      event_end_date: null,
      event_location: null,
      published_at: '2024-01-02T00:00:00Z',
      created_at: '2024-01-02T00:00:00Z',
      updated_at: '2024-01-02T00:00:00Z',
    },
    {
      id: 3,
      type: 'event',
      title: 'Annual Conference 2024',
      slug: 'annual-conference-2024',
      content: '<h1>Join Us!</h1><p>Annual scholarly publishing & editorial governance conference.</p>',
      meta_title: 'Annual Conference 2024',
      meta_description: 'Konferensi tahunan pengelolaan jurnal ilmiah dan tata kelola editorial.',
      status: 'published',
      featured_image: null,
      author: { id: 1, name: 'Super Admin' },
      categories: [{ id: 3, name: 'Editorial', slug: 'editorial' }],
      tags: [{ id: 3, name: 'Update', slug: 'update' }],
      event_start_date: '2024-06-15T09:00:00Z',
      event_end_date: '2024-06-15T17:00:00Z',
      event_location: 'Convention Center, Jakarta',
      published_at: '2024-01-03T00:00:00Z',
      created_at: '2024-01-03T00:00:00Z',
      updated_at: '2024-01-03T00:00:00Z',
    },
  ],
  media: [],
  menus: [
    {
      id: 1,
      name: 'Navigasi Utama Header',
      position: 'header',
      items: [
        { id: 101, menu_id: 1, parent_id: null, label: 'About', url: '/#about', sort_order: 1, children: [] },
        { id: 102, menu_id: 1, parent_id: null, label: 'Capabilities', url: '/#capabilities', sort_order: 2, children: [] },
        { id: 103, menu_id: 1, parent_id: null, label: 'Architecture', url: '/#architecture', sort_order: 3, children: [] },
        { id: 104, menu_id: 1, parent_id: null, label: 'Blog', url: '/blog', sort_order: 4, children: [] },
        { id: 105, menu_id: 1, parent_id: null, label: 'News', url: '/news', sort_order: 5, children: [] },
      ],
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 2,
      name: 'Menu Footer Platform',
      position: 'footer',
      items: [
        { id: 201, menu_id: 2, parent_id: null, label: 'About IamJOS', url: '/#about', sort_order: 1, children: [] },
        { id: 202, menu_id: 2, parent_id: null, label: 'Platform Capabilities', url: '/#capabilities', sort_order: 2, children: [] },
        { id: 203, menu_id: 2, parent_id: null, label: 'Technology & Architecture', url: '/#architecture', sort_order: 3, children: [] },
        { id: 204, menu_id: 2, parent_id: null, label: 'Publishing Ecosystem', url: '/#ecosystem', sort_order: 4, children: [] },
      ],
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
  ],
  settings: {
    site_name: 'IamJOS',
    site_tagline: 'Scholarly Infrastructure',
    site_description:
      'Scholarly publishing technology infrastructure designed to support academic journal management, structured editorial workflows, and institutional publishing operations.',
    contact_email: 'editorial@iamjos.org',
    footer_copyright: 'IamJOS. Scholarly Publishing Infrastructure.',
    maintenance_mode: false,
    updated_at: '2024-01-01T00:00:00Z',
  },
  faqs: [],
};

// ── Persistence ──────────────────────────────────────────────────────────────

function loadHomepageConfig() {
  try {
    if (fs.existsSync(HOMEPAGE_CONFIG_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(HOMEPAGE_CONFIG_PATH, 'utf8'));
      return { ...defaultHomepage, ...parsed };
    }
  } catch (err) {
    console.error('Failed to read homepage-config.json:', err.message);
  }
  return { ...defaultHomepage };
}

function saveHomepageConfig(data) {
  try {
    fs.writeFileSync(HOMEPAGE_CONFIG_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write homepage-config.json:', err.message);
  }
}

function loadDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
      return {
        ...defaultDb,
        ...parsed,
        settings: { ...defaultDb.settings, ...(parsed.settings || {}) },
      };
    }
  } catch (err) {
    console.error('Failed to read cms-demo-db.json:', err.message);
  }
  const initial = JSON.parse(JSON.stringify(defaultDb));
  saveDb(initial);
  return initial;
}

function saveDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write cms-demo-db.json:', err.message);
  }
}

let homepage = loadHomepageConfig();
let db = loadDb();

// ── Auth Helpers ─────────────────────────────────────────────────────────────

const generateToken = (user) =>
  jwt.sign({ id: user.id, email: user.email, roles: user.roles }, JWT_SECRET, { expiresIn: '24h' });

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

function sanitizeUser(u) {
  const { password: _, ...rest } = u;
  return rest;
}

function enrichMenu(menu) {
  const items = Array.isArray(menu.items) ? menu.items : [];
  return {
    ...menu,
    items_count: items.length,
    items: items
      .slice()
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .map((item) => ({ ...item, children: item.children || [] })),
  };
}

// ── Auth Routes ──────────────────────────────────────────────────────────────

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find((u) => u.email === email && u.password === password && u.is_active !== false);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  res.json({
    success: true,
    data: {
      user: sanitizeUser(user),
      token: generateToken(user),
      expires_in: 86400,
    },
  });
});

app.get('/api/auth/me', verifyToken, (req, res) => {
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: sanitizeUser(user) });
});

app.post('/api/auth/logout', verifyToken, (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// ── Dashboard Stats (Dynamic Real-Time) ──────────────────────────────────────

app.get('/api/dashboard/stats', verifyToken, (req, res) => {
  const publishedPages = db.pages.filter((p) => p.status === 'published').length;
  const draftPages = db.pages.filter((p) => p.status !== 'published').length;
  const publishedPosts = db.posts.filter((p) => p.status === 'published');
  const draftPosts = db.posts.filter((p) => p.status !== 'published').length;

  res.json({
    success: true,
    data: {
      published_pages: publishedPages,
      draft_pages: draftPages,
      total_posts: db.posts.length,
      draft_posts: draftPosts,
      published_posts: {
        blog: publishedPosts.filter((p) => p.type === 'blog').length,
        news: publishedPosts.filter((p) => p.type === 'news').length,
        event: publishedPosts.filter((p) => p.type === 'event').length,
      },
      total_media: db.media.length,
      total_users: db.users.filter((u) => u.is_active !== false).length,
      total_categories: db.categories.length,
      total_tags: db.tags.length,
      total_menus: db.menus.length,
    },
  });
});

// ── Pages CRUD ───────────────────────────────────────────────────────────────

app.get('/api/pages', verifyToken, (req, res) => {
  let list = db.pages.slice();
  if (req.query.search) {
    const q = String(req.query.search).toLowerCase();
    list = list.filter((p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q));
  }
  if (req.query.status) {
    list = list.filter((p) => p.status === req.query.status);
  }
  res.json({ success: true, data: paginate(list, req.query.page, 15) });
});

app.get('/api/pages/:id', verifyToken, (req, res) => {
  const page = db.pages.find((p) => p.id === Number(req.params.id));
  if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
  res.json({ success: true, data: page });
});

app.post('/api/pages', verifyToken, (req, res) => {
  const now = new Date().toISOString();
  const author = db.users.find((u) => u.id === req.user.id);
  const status = req.body.status === 'published' ? 'published' : 'draft';
  const item = {
    id: nextId(db.pages),
    title: req.body.title || 'Untitled Page',
    slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.title || 'page'),
    content: req.body.content ?? '',
    builder_layout: req.body.builder_layout ?? null,
    status,
    meta_title: req.body.meta_title ?? null,
    meta_description: req.body.meta_description ?? null,
    author: { id: author?.id || 1, name: author?.name || 'Super Admin' },
    published_at: status === 'published' ? now : null,
    created_at: now,
    updated_at: now,
  };
  db.pages.unshift(item);
  saveDb(db);
  res.status(201).json({ success: true, data: item });
});

app.put('/api/pages/:id', verifyToken, (req, res) => {
  const idx = db.pages.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Page not found' });
  const now = new Date().toISOString();
  const prev = db.pages[idx];
  const nextStatus = req.body.status ?? prev.status;
  db.pages[idx] = {
    ...prev,
    ...req.body,
    id: prev.id,
    slug: req.body.slug ? slugify(req.body.slug) : prev.slug,
    status: nextStatus,
    published_at: nextStatus === 'published' ? prev.published_at || now : null,
    updated_at: now,
  };
  saveDb(db);
  res.json({ success: true, data: db.pages[idx] });
});

app.patch('/api/pages/:id/publish', verifyToken, (req, res) => {
  const page = db.pages.find((p) => p.id === Number(req.params.id));
  if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
  page.status = 'published';
  page.published_at = page.published_at || new Date().toISOString();
  page.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, data: page });
});

app.patch('/api/pages/:id/unpublish', verifyToken, (req, res) => {
  const page = db.pages.find((p) => p.id === Number(req.params.id));
  if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
  page.status = 'draft';
  page.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, data: page });
});

app.delete('/api/pages/:id', verifyToken, (req, res) => {
  const idx = db.pages.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Page not found' });
  db.pages.splice(idx, 1);
  saveDb(db);
  res.json({ success: true, message: 'Page deleted' });
});

app.get('/api/public/pages/:slug', (req, res) => {
  const page = db.pages.find((p) => p.slug === req.params.slug && p.status === 'published');
  if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
  res.json({ success: true, data: page });
});

// ── Posts CRUD ───────────────────────────────────────────────────────────────

app.get('/api/posts', verifyToken, (req, res) => {
  let list = db.posts.slice();
  if (req.query.type) list = list.filter((p) => p.type === req.query.type);
  if (req.query.status) list = list.filter((p) => p.status === req.query.status);
  if (req.query.search) {
    const q = String(req.query.search).toLowerCase();
    list = list.filter((p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q));
  }
  res.json({ success: true, data: paginate(list, req.query.page, 15) });
});

app.get('/api/posts/:id', verifyToken, (req, res) => {
  const post = db.posts.find((p) => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
  res.json({ success: true, data: post });
});

app.post('/api/posts', verifyToken, (req, res) => {
  const now = new Date().toISOString();
  const author = db.users.find((u) => u.id === req.user.id);
  const status = req.body.status === 'published' ? 'published' : 'draft';
  const categoryIds = Array.isArray(req.body.category_ids) ? req.body.category_ids.map(Number) : [];
  const tagIds = Array.isArray(req.body.tag_ids) ? req.body.tag_ids.map(Number) : [];
  const item = {
    id: nextId(db.posts),
    type: req.body.type || 'blog',
    title: req.body.title || 'Untitled Post',
    slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.title || 'post'),
    content: req.body.content ?? '',
    status,
    meta_title: req.body.meta_title ?? null,
    meta_description: req.body.meta_description ?? null,
    featured_image: null,
    author: { id: author?.id || 1, name: author?.name || 'Super Admin' },
    categories: db.categories
      .filter((c) => categoryIds.includes(c.id))
      .map(({ id, name, slug }) => ({ id, name, slug })),
    tags: db.tags
      .filter((t) => tagIds.includes(t.id))
      .map(({ id, name, slug }) => ({ id, name, slug })),
    event_start_date: req.body.event_start_date ?? null,
    event_end_date: req.body.event_end_date ?? null,
    event_location: req.body.event_location ?? null,
    published_at: status === 'published' ? now : null,
    created_at: now,
    updated_at: now,
  };
  db.posts.unshift(item);
  saveDb(db);
  res.status(201).json({ success: true, data: item });
});

app.put('/api/posts/:id', verifyToken, (req, res) => {
  const idx = db.posts.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Post not found' });
  const now = new Date().toISOString();
  const prev = db.posts[idx];
  const nextStatus = req.body.status ?? prev.status;
  const categories = Array.isArray(req.body.category_ids)
    ? db.categories
        .filter((c) => req.body.category_ids.map(Number).includes(c.id))
        .map(({ id, name, slug }) => ({ id, name, slug }))
    : prev.categories;
  const tags = Array.isArray(req.body.tag_ids)
    ? db.tags
        .filter((t) => req.body.tag_ids.map(Number).includes(t.id))
        .map(({ id, name, slug }) => ({ id, name, slug }))
    : prev.tags;

  db.posts[idx] = {
    ...prev,
    ...req.body,
    id: prev.id,
    slug: req.body.slug ? slugify(req.body.slug) : prev.slug,
    status: nextStatus,
    categories,
    tags,
    published_at: nextStatus === 'published' ? prev.published_at || now : null,
    updated_at: now,
  };
  saveDb(db);
  res.json({ success: true, data: db.posts[idx] });
});

app.patch('/api/posts/:id/publish', verifyToken, (req, res) => {
  const post = db.posts.find((p) => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
  post.status = 'published';
  post.published_at = post.published_at || new Date().toISOString();
  post.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, data: post });
});

app.patch('/api/posts/:id/unpublish', verifyToken, (req, res) => {
  const post = db.posts.find((p) => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
  post.status = 'draft';
  post.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, data: post });
});

app.delete('/api/posts/:id', verifyToken, (req, res) => {
  const idx = db.posts.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Post not found' });
  db.posts.splice(idx, 1);
  saveDb(db);
  res.json({ success: true, message: 'Post deleted' });
});

app.get('/api/public/posts', (req, res) => {
  let list = db.posts.filter((p) => p.status === 'published');
  if (req.query.type) list = list.filter((p) => p.type === req.query.type);
  res.json({ success: true, data: paginate(list, req.query.page, 10) });
});

app.get('/api/public/posts/:type/:slug', (req, res) => {
  const post = db.posts.find(
    (p) => p.type === req.params.type && p.slug === req.params.slug && p.status === 'published',
  );
  if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
  res.json({ success: true, data: post });
});

// ── Homepage Config ──────────────────────────────────────────────────────────

app.get('/api/homepage', verifyToken, (req, res) => {
  res.json({ success: true, data: homepage });
});

app.put('/api/homepage', verifyToken, (req, res) => {
  const allowedFields = [
    'hero_eyebrow',
    'hero_title',
    'hero_subtitle',
    'hero_cta_label',
    'hero_cta_url',
    'hero_secondary_cta_label',
    'hero_secondary_cta_url',
    'hero_bg_preset',
    'hero_bg_image_id',
    'hero_bg_image_url',
    'hero_grid_opacity',
    'hero_overlay_opacity',
    'hero_show_focus_panel',
    'hero_text_animation',
    'hero_text_animation_speed',
    'feature_block_1_enabled',
    'feature_block_1_icon_id',
    'feature_block_1_title',
    'feature_block_1_desc',
    'feature_block_2_enabled',
    'feature_block_2_icon_id',
    'feature_block_2_title',
    'feature_block_2_desc',
    'feature_block_3_enabled',
    'feature_block_3_icon_id',
    'feature_block_3_title',
    'feature_block_3_desc',
    'builder_layout',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  homepage = { ...homepage, ...updates, updated_at: new Date().toISOString() };
  saveHomepageConfig(homepage);
  res.json({ success: true, message: 'Homepage configuration updated successfully', data: homepage });
});

app.get('/api/public/homepage', (req, res) => {
  res.json({ success: true, data: homepage });
});

// ── Categories CRUD ──────────────────────────────────────────────────────────

app.get('/api/categories', verifyToken, (req, res) => {
  const data = db.categories.map((cat) => ({
    ...cat,
    posts_count: db.posts.filter((p) => (p.categories || []).some((c) => c.id === cat.id)).length,
  }));
  res.json({ success: true, data });
});

app.post('/api/categories', verifyToken, (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(422).json({ success: false, message: 'Nama kategori wajib diisi' });
  const item = {
    id: nextId(db.categories),
    name,
    slug: req.body.slug ? slugify(req.body.slug) : slugify(name),
    description: req.body.description ?? '',
  };
  db.categories.push(item);
  saveDb(db);
  res.status(201).json({ success: true, data: { ...item, posts_count: 0 } });
});

app.put('/api/categories/:id', verifyToken, (req, res) => {
  const idx = db.categories.findIndex((c) => c.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Category not found' });
  const prev = db.categories[idx];
  const name = req.body.name !== undefined ? String(req.body.name).trim() : prev.name;
  db.categories[idx] = {
    ...prev,
    name: name || prev.name,
    slug: req.body.slug ? slugify(req.body.slug) : prev.slug,
    description: req.body.description !== undefined ? req.body.description : prev.description,
  };
  saveDb(db);
  res.json({ success: true, data: db.categories[idx] });
});

app.delete('/api/categories/:id', verifyToken, (req, res) => {
  const idx = db.categories.findIndex((c) => c.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Category not found' });
  db.categories.splice(idx, 1);
  saveDb(db);
  res.json({ success: true, message: 'Category deleted' });
});

// ── Tags CRUD ────────────────────────────────────────────────────────────────

app.get('/api/tags', verifyToken, (req, res) => {
  const data = db.tags.map((tag) => ({
    ...tag,
    posts_count: db.posts.filter((p) => (p.tags || []).some((t) => t.id === tag.id)).length,
  }));
  res.json({ success: true, data });
});

app.post('/api/tags', verifyToken, (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(422).json({ success: false, message: 'Nama tag wajib diisi' });
  const item = {
    id: nextId(db.tags),
    name,
    slug: req.body.slug ? slugify(req.body.slug) : slugify(name),
    description: req.body.description ?? '',
  };
  db.tags.push(item);
  saveDb(db);
  res.status(201).json({ success: true, data: { ...item, posts_count: 0 } });
});

app.put('/api/tags/:id', verifyToken, (req, res) => {
  const idx = db.tags.findIndex((t) => t.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Tag not found' });
  const prev = db.tags[idx];
  const name = req.body.name !== undefined ? String(req.body.name).trim() : prev.name;
  db.tags[idx] = {
    ...prev,
    name: name || prev.name,
    slug: req.body.slug ? slugify(req.body.slug) : prev.slug,
    description: req.body.description !== undefined ? req.body.description : prev.description,
  };
  saveDb(db);
  res.json({ success: true, data: db.tags[idx] });
});

app.delete('/api/tags/:id', verifyToken, (req, res) => {
  const idx = db.tags.findIndex((t) => t.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Tag not found' });
  db.tags.splice(idx, 1);
  saveDb(db);
  res.json({ success: true, message: 'Tag deleted' });
});

// ── Media CRUD (Supports Multipart Upload Without Extra Dependencies) ────────

app.get('/api/media', verifyToken, (req, res) => {
  let list = db.media.slice();
  if (req.query.q) {
    const q = String(req.query.q).toLowerCase();
    list = list.filter((m) => m.original_filename.toLowerCase().includes(q));
  }
  if (req.query.type === 'image') {
    list = list.filter((m) => m.mime_type.startsWith('image/'));
  } else if (req.query.type === 'document') {
    list = list.filter((m) => !m.mime_type.startsWith('image/'));
  }
  res.json({ success: true, data: paginate(list, req.query.page, 18) });
});

app.get('/api/media/:id', (req, res) => {
  const item = db.media.find((m) => m.id === Number(req.params.id));
  if (!item) return res.status(404).json({ success: false, message: 'Media not found' });
  res.json({ success: true, data: item });
});

app.get('/api/media/:id/file', (req, res) => {
  const item = db.media.find((m) => m.id === Number(req.params.id));
  if (!item || !item.file_path) {
    return res.status(404).json({ success: false, message: 'Media file not found' });
  }
  const absPath = path.join(__dirname, 'public', item.file_path);
  if (!fs.existsSync(absPath)) {
    return res.status(404).json({ success: false, message: 'Media file missing on disk' });
  }
  if (item.mime_type) res.type(item.mime_type);
  res.sendFile(absPath);
});

app.post('/api/media', verifyToken, (req, res) => {
  const contentType = req.headers['content-type'] || '';
  if (!contentType.includes('multipart/form-data')) {
    return res.status(400).json({ success: false, message: 'Expected multipart/form-data' });
  }
  const boundaryMatch = contentType.match(/boundary=([^\s;]+)/);
  if (!boundaryMatch) {
    return res.status(400).json({ success: false, message: 'Missing multipart boundary' });
  }
  const boundaryRaw = boundaryMatch[1].replace(/^"|"$/g, '');
  const boundary = Buffer.from(`--${boundaryRaw}`);
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    try {
      const body = Buffer.concat(chunks);
      const firstIdx = body.indexOf(boundary);
      const headerEnd = body.indexOf(Buffer.from('\r\n\r\n'), firstIdx);
      if (firstIdx === -1 || headerEnd === -1) {
        return res.status(400).json({ success: false, message: 'Invalid upload payload' });
      }
      const headerStr = body.slice(firstIdx + boundary.length, headerEnd).toString('utf8');
      const fileMatch = headerStr.match(/filename="([^"]+)"/);
      const mimeMatch = headerStr.match(/Content-Type:\s*([^\r\n]+)/i);
      const originalFilename = fileMatch ? path.basename(fileMatch[1]) : `upload-${Date.now()}.bin`;
      const mimeType = mimeMatch ? mimeMatch[1].trim() : 'application/octet-stream';

      const contentStart = headerEnd + 4;
      const nextBoundaryIdx = body.indexOf(boundary, contentStart);
      const fileBuffer = body.slice(contentStart, Math.max(contentStart, nextBoundaryIdx - 2));

      const safeName = `${Date.now()}-${originalFilename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, safeName), fileBuffer);

      const fileUrl = `/uploads/${safeName}`;
      const isImage = mimeType.startsWith('image/');
      const mediaItem = {
        id: nextId(db.media),
        original_filename: originalFilename,
        file_path: fileUrl,
        file_url: fileUrl,
        thumbnail_300: isImage ? fileUrl : null,
        thumbnail_800: isImage ? fileUrl : null,
        thumbnail_300_url: isImage ? fileUrl : null,
        thumbnail_800_url: isImage ? fileUrl : null,
        file_size: fileBuffer.length,
        mime_type: mimeType,
        uploader_id: req.user.id,
        created_at: new Date().toISOString(),
      };
      db.media.unshift(mediaItem);
      saveDb(db);
      res.status(201).json({ success: true, data: mediaItem });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });
});

app.delete('/api/media/:id', verifyToken, (req, res) => {
  const idx = db.media.findIndex((m) => m.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Media not found' });
  const [removed] = db.media.splice(idx, 1);
  if (removed?.file_path) {
    const absPath = path.join(__dirname, 'public', removed.file_path);
    if (fs.existsSync(absPath)) {
      try { fs.unlinkSync(absPath); } catch {}
    }
  }
  saveDb(db);
  res.json({ success: true, message: 'Media deleted' });
});

// ── Menus CRUD + Public Menus ────────────────────────────────────────────────

app.get('/api/menus', verifyToken, (req, res) => {
  res.json({ success: true, data: db.menus.map(enrichMenu) });
});

app.post('/api/menus', verifyToken, (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(422).json({ success: false, message: 'Menu name is required' });
  const now = new Date().toISOString();
  const menu = {
    id: nextId(db.menus),
    name,
    position: null,
    items: [],
    created_at: now,
    updated_at: now,
  };
  db.menus.push(menu);
  saveDb(db);
  res.status(201).json({ success: true, data: enrichMenu(menu) });
});

app.get('/api/menus/:id', verifyToken, (req, res) => {
  const menu = db.menus.find((m) => m.id === Number(req.params.id));
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
  res.json({ success: true, data: enrichMenu(menu) });
});

app.put('/api/menus/:id', verifyToken, (req, res) => {
  const menu = db.menus.find((m) => m.id === Number(req.params.id));
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
  if (req.body.name) menu.name = String(req.body.name).trim();
  menu.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, data: enrichMenu(menu) });
});

app.delete('/api/menus/:id', verifyToken, (req, res) => {
  const idx = db.menus.findIndex((m) => m.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'Menu not found' });
  db.menus.splice(idx, 1);
  saveDb(db);
  res.json({ success: true, message: 'Menu deleted' });
});

app.post('/api/menus/:id/items', verifyToken, (req, res) => {
  const menu = db.menus.find((m) => m.id === Number(req.params.id));
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
  const allItemIds = db.menus.flatMap((m) => (m.items || []).map((i) => ({ id: i.id })));
  const item = {
    id: nextId(allItemIds),
    menu_id: menu.id,
    parent_id: req.body.parent_id ?? null,
    label: String(req.body.label || '').trim() || 'Menu Item',
    url: String(req.body.url || '#').trim(),
    sort_order: (menu.items || []).length + 1,
    children: [],
  };
  menu.items = menu.items || [];
  menu.items.push(item);
  menu.updated_at = new Date().toISOString();
  saveDb(db);
  res.status(201).json({ success: true, data: item });
});

app.put('/api/menus/:id/items/reorder', verifyToken, (req, res) => {
  const menu = db.menus.find((m) => m.id === Number(req.params.id));
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
  const orderedIds = Array.isArray(req.body.ordered_ids) ? req.body.ordered_ids.map(Number) : [];
  (menu.items || []).forEach((item) => {
    const pos = orderedIds.indexOf(item.id);
    if (pos !== -1) item.sort_order = pos + 1;
  });
  menu.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, data: enrichMenu(menu) });
});

app.put('/api/menus/:id/items/:itemId', verifyToken, (req, res) => {
  const menu = db.menus.find((m) => m.id === Number(req.params.id));
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
  const item = (menu.items || []).find((i) => i.id === Number(req.params.itemId));
  if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });
  if (req.body.label !== undefined) item.label = String(req.body.label).trim();
  if (req.body.url !== undefined) item.url = String(req.body.url).trim();
  if (req.body.parent_id !== undefined) item.parent_id = req.body.parent_id;
  menu.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, data: item });
});

app.delete('/api/menus/:id/items/:itemId', verifyToken, (req, res) => {
  const menu = db.menus.find((m) => m.id === Number(req.params.id));
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
  menu.items = (menu.items || []).filter((i) => i.id !== Number(req.params.itemId));
  menu.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, message: 'Menu item deleted' });
});

app.put('/api/menus/:id/assign-position', verifyToken, (req, res) => {
  const menu = db.menus.find((m) => m.id === Number(req.params.id));
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
  const pos = req.body.position === 'none' || !req.body.position ? null : req.body.position;
  if (pos) {
    db.menus.forEach((m) => {
      if (m.id !== menu.id && m.position === pos) m.position = null;
    });
  }
  menu.position = pos;
  menu.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, data: enrichMenu(menu) });
});

app.get('/api/public/menus/:position', (req, res) => {
  const menu = db.menus.find((m) => m.position === req.params.position);
  res.json({ success: true, data: menu ? enrichMenu(menu) : null });
});

// ── Users CRUD ───────────────────────────────────────────────────────────────

app.get('/api/users', verifyToken, (req, res) => {
  let list = db.users.map(sanitizeUser);
  if (req.query.search) {
    const q = String(req.query.search).toLowerCase();
    list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }
  res.json({ success: true, data: paginate(list, req.query.page, 15) });
});

app.post('/api/users', verifyToken, (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(422).json({ success: false, message: 'Name, email, and password are required' });
  }
  if (db.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(422).json({ success: false, message: 'Email already exists' });
  }
  const now = new Date().toISOString();
  const user = {
    id: nextId(db.users),
    name: String(name).trim(),
    email: String(email).trim(),
    password: String(password),
    roles: [role || 'viewer'],
    is_active: true,
    created_at: now,
    updated_at: now,
  };
  db.users.push(user);
  saveDb(db);
  res.status(201).json({ success: true, data: sanitizeUser(user) });
});

app.put('/api/users/:id', verifyToken, (req, res) => {
  const idx = db.users.findIndex((u) => u.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, message: 'User not found' });
  const prev = db.users[idx];
  db.users[idx] = {
    ...prev,
    name: req.body.name !== undefined ? String(req.body.name).trim() : prev.name,
    email: req.body.email !== undefined ? String(req.body.email).trim() : prev.email,
    password: req.body.password ? String(req.body.password) : prev.password,
    is_active: req.body.is_active !== undefined ? Boolean(req.body.is_active) : prev.is_active,
    updated_at: new Date().toISOString(),
  };
  saveDb(db);
  res.json({ success: true, data: sanitizeUser(db.users[idx]) });
});

app.patch('/api/users/:id/role', verifyToken, (req, res) => {
  const user = db.users.find((u) => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  if (req.body.role) {
    user.roles = [req.body.role];
    user.updated_at = new Date().toISOString();
    saveDb(db);
  }
  res.json({ success: true, data: sanitizeUser(user) });
});

app.delete('/api/users/:id', verifyToken, (req, res) => {
  const user = db.users.find((u) => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.is_active = false;
  user.updated_at = new Date().toISOString();
  saveDb(db);
  res.json({ success: true, message: 'User deactivated' });
});

// ── Settings & Public Settings ───────────────────────────────────────────────

app.get('/api/settings', verifyToken, (req, res) => {
  res.json({ success: true, data: db.settings });
});

app.put('/api/settings', verifyToken, (req, res) => {
  const allowed = [
    'site_name',
    'site_tagline',
    'site_description',
    'contact_email',
    'footer_copyright',
    'maintenance_mode',
  ];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  db.settings = {
    ...db.settings,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  saveDb(db);
  res.json({ success: true, message: 'Settings updated', data: db.settings });
});

app.get('/api/public/settings', (req, res) => {
  res.json({ success: true, data: db.settings });
});

app.get('/api/public/faqs', (req, res) => {
  res.json({ success: true, data: db.faqs || [] });
});

// ── Start Server ─────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log('🚀 IamJOS CMS Demo Backend (Persisted Full CRUD)');
  console.log('📡 Server running at: http://localhost:' + PORT);
  console.log('🔌 API endpoints available at: http://localhost:' + PORT + '/api');
  console.log('💾 Database file: ' + DB_PATH);
});
