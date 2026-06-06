#!/usr/bin/env node
/**
 * WordPress-like CMS - Demo Backend Server
 * 
 * This is a mock backend server that provides demo data
 * for testing the frontend without requiring PHP/Laravel.
 */

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'demo-secret-key';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Mock Data
const users = [
  {
    id: 1,
    name: 'Super Admin',
    email: 'admin@cms.local',
    password: 'password', // In real app, this would be hashed
    roles: ['super_admin'],
    is_active: true,
    created_at: '2024-01-01T00:00:00Z'
  }
];

const pages = [
  {
    id: 1,
    title: 'About Us',
    slug: 'about-us',
    content: '<h1>About Our Company</h1><p>Welcome to our amazing company...</p>',
    status: 'published',
    meta_title: 'About Us - Our Story',
    meta_description: 'Learn more about our company history and mission.',
    published_at: '2024-01-01T00:00:00Z',
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    title: 'Services',
    slug: 'services',
    content: '<h1>Our Services</h1><p>We offer a wide range of services...</p>',
    status: 'published',
    published_at: '2024-01-01T00:00:00Z',
    created_at: '2024-01-01T00:00:00Z'
  }
];

const posts = [
  {
    id: 1,
    type: 'blog',
    title: 'Welcome to Our Blog',
    slug: 'welcome-to-our-blog',
    content: '<h1>Welcome!</h1><p>This is our first blog post...</p>',
    status: 'published',
    author: { id: 1, name: 'Super Admin' },
    categories: [{ id: 1, name: 'General', slug: 'general' }],
    tags: [{ id: 1, name: 'Welcome', slug: 'welcome' }],
    published_at: '2024-01-01T00:00:00Z',
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    type: 'news',
    title: 'Company News Update',
    slug: 'company-news-update',
    content: '<h1>Latest News</h1><p>Here are the latest updates...</p>',
    status: 'published',
    author: { id: 1, name: 'Super Admin' },
    published_at: '2024-01-02T00:00:00Z',
    created_at: '2024-01-02T00:00:00Z'
  },
  {
    id: 3,
    type: 'event',
    title: 'Annual Conference 2024',
    slug: 'annual-conference-2024',
    content: '<h1>Join Us!</h1><p>Our annual conference is coming...</p>',
    status: 'published',
    event_start_date: '2024-06-15T09:00:00Z',
    event_end_date: '2024-06-15T17:00:00Z',
    event_location: 'Convention Center, Jakarta',
    published_at: '2024-01-03T00:00:00Z',
    created_at: '2024-01-03T00:00:00Z'
  }
];

const homepage = {
  id: 1,
  hero_title: 'Welcome to Our Amazing Website',
  hero_subtitle: 'Discover our powerful content management system built with modern technologies.',
  hero_cta_label: 'Get Started',
  hero_cta_url: '/contact',
  hero_bg_image_id: null,
  
  feature_block_1_enabled: true,
  feature_block_1_title: 'Easy to Use',
  feature_block_1_desc: 'Manage your content with a simple, intuitive interface designed for everyone.',
  
  feature_block_2_enabled: true,
  feature_block_2_title: 'Powerful Features',
  feature_block_2_desc: 'Advanced page builder, media management, and multi-user collaboration.',
  
  feature_block_3_enabled: true,
  feature_block_3_title: 'Fully Customizable',
  feature_block_3_desc: 'Tailor every aspect of your website to match your brand and needs.',
  
  builder_layout: null,
  updated_at: '2024-01-01T00:00:00Z'
};

const stats = {
  published_pages: 2,
  draft_pages: 0,
  total_posts: 3,
  draft_posts: 0,
  published_posts: {
    blog: 1,
    news: 1,
    event: 1
  },
  total_media: 0,
  total_users: 1
};

// Helper functions
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, roles: user.roles },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// Routes

// Auth routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  
  const token = generateToken(user);
  const { password: _, ...userWithoutPassword } = user;
  
  res.json({
    success: true,
    data: {
      user: userWithoutPassword,
      token,
      expires_in: 86400
    }
  });
});

app.get('/api/auth/me', verifyToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  
  const { password: _, ...userWithoutPassword } = user;
  res.json({ success: true, data: userWithoutPassword });
});

app.post('/api/auth/logout', verifyToken, (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// Dashboard
app.get('/api/dashboard/stats', verifyToken, (req, res) => {
  res.json({ success: true, data: stats });
});

// Pages
app.get('/api/pages', verifyToken, (req, res) => {
  res.json({
    success: true,
    data: {
      data: pages,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: pages.length
      }
    }
  });
});

app.get('/api/public/pages/:slug', (req, res) => {
  const page = pages.find(p => p.slug === req.params.slug && p.status === 'published');
  if (!page) {
    return res.status(404).json({ success: false, message: 'Page not found' });
  }
  res.json({ success: true, data: page });
});

// Posts
app.get('/api/posts', verifyToken, (req, res) => {
  let filteredPosts = posts;
  
  if (req.query.type) {
    filteredPosts = posts.filter(p => p.type === req.query.type);
  }
  
  res.json({
    success: true,
    data: {
      data: filteredPosts,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: filteredPosts.length
      }
    }
  });
});

app.get('/api/public/posts', (req, res) => {
  let filteredPosts = posts.filter(p => p.status === 'published');
  
  if (req.query.type) {
    filteredPosts = filteredPosts.filter(p => p.type === req.query.type);
  }
  
  const page = parseInt(req.query.page) || 1;
  const perPage = 10;
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const paginatedPosts = filteredPosts.slice(start, end);
  
  res.json({
    success: true,
    data: {
      data: paginatedPosts,
      meta: {
        current_page: page,
        last_page: Math.ceil(filteredPosts.length / perPage),
        per_page: perPage,
        total: filteredPosts.length
      }
    }
  });
});

app.get('/api/public/posts/:type/:slug', (req, res) => {
  const post = posts.find(p => 
    p.type === req.params.type && 
    p.slug === req.params.slug && 
    p.status === 'published'
  );
  
  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found' });
  }
  
  res.json({ success: true, data: post });
});

// Homepage
app.get('/api/homepage', verifyToken, (req, res) => {
  res.json({ success: true, data: homepage });
});

app.get('/api/public/homepage', (req, res) => {
  res.json({ success: true, data: homepage });
});

// Categories & Tags
app.get('/api/categories', verifyToken, (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 1, name: 'General', slug: 'general' },
      { id: 2, name: 'Technology', slug: 'technology' },
      { id: 3, name: 'Business', slug: 'business' }
    ]
  });
});

app.get('/api/tags', verifyToken, (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 1, name: 'Welcome', slug: 'welcome' },
      { id: 2, name: 'News', slug: 'news' },
      { id: 3, name: 'Update', slug: 'update' }
    ]
  });
});

// Media
app.get('/api/media', verifyToken, (req, res) => {
  res.json({
    success: true,
    data: {
      data: [],
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: 0
      }
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 WordPress-like CMS Demo Backend');
  console.log('📡 Server running at: http://localhost:' + PORT);
  console.log('🔌 API endpoints available at: http://localhost:' + PORT + '/api');
  console.log('');
  console.log('🔑 Demo Login:');
  console.log('   Email: admin@cms.local');
  console.log('   Password: password');
  console.log('');
  console.log('📱 Frontend should be running at: http://localhost:5173');
  console.log('   Admin Panel: http://localhost:5173/admin/login');
  console.log('   Public Site: http://localhost:5173/');
  console.log('');
  console.log('Press Ctrl+C to stop the server');
});