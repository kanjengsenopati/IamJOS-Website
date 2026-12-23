# Requirements Document

## Introduction

This document specifies the requirements for a focused Content Management System (CMS) built with Laravel (backend API), React with Vite (frontend), and PostgreSQL. The system provides a modern admin panel for managing users, navigation menus, static pages, a homepage, blog/news/events content, media files, and a drag-and-drop page builder. The public frontend renders all managed content. The UI uses Plus Jakarta Sans typography with a modern premium design.

## Glossary

- **CMS_System**: The complete content management system including the Laravel API, React frontend, and PostgreSQL database
- **Admin_Panel**: The React-based administrative interface where authorized users manage content and settings
- **API_Gateway**: The Laravel RESTful API handling all backend operations
- **Frontend_App**: The React + Vite public-facing application that renders published content
- **Database**: The PostgreSQL database storing all system data
- **User_Manager**: The subsystem responsible for authentication, authorization, and role management
- **Menu_Manager**: The subsystem for managing navigation menus and menu items
- **Page_Manager**: The subsystem for managing static CMS pages
- **Homepage_Manager**: The subsystem for managing homepage section content
- **Post_Manager**: The subsystem for managing blog, news, and event posts
- **Media_Manager**: The subsystem for uploading and managing media files
- **Page_Builder**: The visual drag-and-drop editor for composing pages from blocks
- **Post**: A content entry belonging to a post type (Blog, News, or Event)
- **Page**: A static content entry (e.g., About, Contact) managed by the Page_Manager
- **Block**: A configurable UI widget used in the Page_Builder (Hero, Text, Image, etc.)
- **Slug**: A URL-safe identifier derived from the title, used in public URLs
- **Super_Admin**: The highest-privilege role with full system access
- **Admin**: A role with access to all content and user management except system-level settings
- **Editor**: A role with access to create, edit, and publish all content
- **Viewer**: A role with read-only access to the Admin_Panel

---

## Requirements

### Requirement 1: User Authentication

**User Story:** As a system user, I want to securely log in and out of the Admin_Panel, so that only authorized users can manage content.

#### Acceptance Criteria

1. THE User_Manager SHALL support user registration with name, email, and password
2. WHEN a user submits valid credentials, THE User_Manager SHALL authenticate the user and issue a JWT access token
3. WHEN a user submits invalid credentials, THE User_Manager SHALL reject authentication and return a 401 error response
4. WHEN a user logs out, THE User_Manager SHALL invalidate the active JWT token
5. THE User_Manager SHALL hash all passwords using bcrypt before storage
6. WHEN an unauthenticated request accesses a protected API endpoint, THE API_Gateway SHALL return a 401 Unauthorized response

---

### Requirement 2: Role-Based Access Control (RBAC)

**User Story:** As a Super Admin, I want to assign roles to users, so that each user can only perform actions appropriate to their responsibility.

#### Acceptance Criteria

1. THE User_Manager SHALL support four predefined roles: Super_Admin, Admin, Editor, and Viewer
2. THE User_Manager SHALL enforce the following permissions per role:
   - **Super_Admin**: full access to all modules including user management and system settings
   - **Admin**: full access to all content modules and user management, no system settings
   - **Editor**: create, edit, and publish content in all content modules; no user management
   - **Viewer**: read-only access to Admin_Panel; cannot create, edit, or delete any content
3. WHEN a user attempts an action outside their role's permissions, THE API_Gateway SHALL return a 403 Forbidden response
4. THE Admin_Panel SHALL display only the navigation items and actions permitted for the current user's role
5. WHERE the user has Super_Admin role, THE User_Manager SHALL allow creating, editing, and deactivating user accounts
6. WHERE the user has Super_Admin or Admin role, THE User_Manager SHALL allow assigning roles to other users

---

### Requirement 3: Menu Manager

**User Story:** As an Admin, I want to create and manage navigation menus, so that the public site has structured navigation.

#### Acceptance Criteria

1. THE Menu_Manager SHALL allow creating, editing, and deleting named navigation menus
2. THE Menu_Manager SHALL allow adding menu items with a label and URL to any menu
3. THE Menu_Manager SHALL support nested menu items up to 2 levels deep (parent and child)
4. WHEN a user reorders menu items via drag-and-drop, THE Menu_Manager SHALL save the new order and persist it to the Database
5. THE Menu_Manager SHALL allow assigning a menu to a position: header, sidebar, or footer
6. WHEN a position already has an assigned menu, THE Menu_Manager SHALL replace the existing assignment when a new menu is assigned to that position
7. THE Frontend_App SHALL render the header menu at the header position and the footer menu at the footer position
8. IF a menu item has child items, THE Frontend_App SHALL render the child items as a nested dropdown

---

### Requirement 4: Page Manager

**User Story:** As an Editor, I want to create and manage static pages, so that the public site has informational content like About and Contact.

#### Acceptance Criteria

1. THE Page_Manager SHALL allow creating, editing, and deleting static pages
2. WHEN creating or editing a page, THE Page_Manager SHALL require a title and SHALL auto-generate a unique slug from the title
3. WHEN a user manually sets a slug, THE Page_Manager SHALL validate that the slug is unique and contains only lowercase letters, digits, and hyphens
4. THE Page_Manager SHALL support rich text content editing for the page body
5. THE Page_Manager SHALL support SEO metadata per page: meta title, meta description
6. THE Page_Manager SHALL support two status values for pages: draft and published
7. WHEN a page status is set to published, THE Frontend_App SHALL render the page at its slug URL
8. WHEN a page status is draft, THE Frontend_App SHALL return a 404 response for that page's URL
9. THE Page_Manager SHALL allow pages to be built using the Page_Builder in addition to the rich text editor

---

### Requirement 5: Homepage Management

**User Story:** As an Admin, I want to manage the homepage content sections from the Admin_Panel, so that the homepage reflects current priorities without code changes.

#### Acceptance Criteria

1. THE Homepage_Manager SHALL provide a dedicated admin section for managing homepage content
2. THE Homepage_Manager SHALL allow configuring the hero section with: title, subtitle, CTA button label, CTA button URL, and background image
3. THE Homepage_Manager SHALL allow configuring up to 3 featured feature blocks, each with: icon or image, title, and description
4. WHEN the homepage configuration is saved, THE Frontend_App SHALL reflect the updated content immediately on the public homepage
5. THE Homepage_Manager SHALL allow enabling or disabling each feature block individually
6. IF a hero background image is not set, THE Frontend_App SHALL render the hero section with a default background color
7. THE Homepage_Manager SHALL allow using the Page_Builder to manage the full homepage layout as an alternative to the structured section editor

---

### Requirement 6: Blog / News & Events Manager

**User Story:** As an Editor, I want to create and manage blog posts, news articles, and events, so that the public site has dynamic content.

#### Acceptance Criteria

1. THE Post_Manager SHALL support three post types: Blog, News, and Event
2. WHEN creating or editing a post, THE Post_Manager SHALL require: title, content (rich text), and post type
3. THE Post_Manager SHALL auto-generate a unique slug from the post title, with manual override allowed
4. THE Post_Manager SHALL support assigning a featured image, categories, and tags to any post
5. THE Post_Manager SHALL support two status values for posts: draft and published
6. WHEN a post is published, THE Frontend_App SHALL display it on the corresponding public listing page (blog, news, or events)
7. THE Post_Manager SHALL support additional fields for Event post type: start date, end date, and location
8. IF a post is of type Event and the start date is in the past, THE Frontend_App SHALL still display the event on the archive page (no automatic hiding)
9. THE Admin_Panel SHALL provide separate listing views for Blog, News, and Event post types
10. THE Post_Manager SHALL allow assigning posts to categories and tags, supporting multiple values per post
11. THE Frontend_App SHALL provide public listing pages and detail pages for each post type
12. THE Frontend_App SHALL display posts in descending order by publication date on listing pages

---

### Requirement 7: Media Manager

**User Story:** As an Editor, I want to upload and manage media files, so that I can use images and documents throughout the site content.

#### Acceptance Criteria

1. THE Media_Manager SHALL support uploading files of type: JPEG, PNG, WebP, SVG, and PDF
2. WHEN a user uploads a file exceeding 10MB, THE Media_Manager SHALL reject the upload and return a descriptive error message
3. WHEN a user uploads an image (JPEG, PNG, WebP), THE Media_Manager SHALL generate thumbnail versions at sizes 300×300 and 800×600
4. THE Media_Manager SHALL store metadata for each file: original filename, file path, file size, MIME type, uploader, and upload timestamp
5. THE Media_Manager SHALL display uploaded files in a grid view in the Admin_Panel
6. THE Media_Manager SHALL allow searching files by filename and filtering by file type (image or document)
7. THE Media_Manager SHALL allow deleting a media file
8. WHEN a media file is deleted, THE Media_Manager SHALL remove the file from storage and delete its database record
9. THE Admin_Panel SHALL provide a media picker component so content editors can select media files when editing pages, posts, or homepage sections

---

### Requirement 8: Page Builder

**User Story:** As an Editor, I want a visual drag-and-drop page builder, so that I can compose rich page layouts without writing code.

#### Acceptance Criteria

1. THE Page_Builder SHALL be available for use when editing Pages and the Homepage
2. THE Page_Builder SHALL provide the following block types: Hero, Text, Image, Gallery, CTA Button, Two-Column, Cards Grid, Video Embed, Spacer
3. WHEN a user adds a block to the canvas, THE Page_Builder SHALL allow configuring block-specific settings (text content, image, colors, padding)
4. THE Page_Builder SHALL allow reordering blocks on the canvas via drag-and-drop
5. THE Page_Builder SHALL allow deleting any block from the canvas
6. WHEN a page or homepage is saved with Page_Builder content, THE CMS_System SHALL persist the block layout and configuration to the Database
7. WHEN the Frontend_App renders a page built with the Page_Builder, THE Frontend_App SHALL render each block according to its type and saved configuration
8. THE Page_Builder SHALL provide a live preview of the page as blocks are added and configured
9. IF a Video Embed block is configured with a URL, THE Page_Builder SHALL accept YouTube and Vimeo URLs
10. THE Page_Builder SHALL allow setting padding (none, small, medium, large) on each block independently

---

### Requirement 9: RESTful API

**User Story:** As a frontend developer, I want a complete REST API, so that the React frontend can consume all CMS operations.

#### Acceptance Criteria

1. THE API_Gateway SHALL provide RESTful endpoints for all CMS modules: users, menus, pages, homepage, posts, media
2. THE API_Gateway SHALL use JSON for all request and response payloads
3. THE API_Gateway SHALL implement JWT-based authentication for all protected endpoints
4. THE API_Gateway SHALL validate all input and return descriptive validation error messages with a 400 Bad Request status for invalid requests
5. THE API_Gateway SHALL implement pagination for all list endpoints, returning page number, page size, total count, and data array
6. THE API_Gateway SHALL return appropriate HTTP status codes: 200 for success, 201 for created, 400 for validation errors, 401 for unauthenticated, 403 for forbidden, 404 for not found, 500 for server errors
7. THE API_Gateway SHALL provide public (unauthenticated) read endpoints for: published pages, published posts by type, homepage configuration, and menus by position

---

### Requirement 10: Admin Panel UI

**User Story:** As any admin user, I want a modern, consistent admin interface, so that I can manage content efficiently.

#### Acceptance Criteria

1. THE Admin_Panel SHALL use Plus Jakarta Sans as the primary font family
2. THE Admin_Panel SHALL implement a modern premium UI design with consistent spacing, color palette, and component styles
3. THE Admin_Panel SHALL be responsive and functional on desktop (≥1024px), tablet (768–1023px), and mobile (<768px) viewports
4. THE Admin_Panel SHALL display a sidebar navigation listing all permitted modules for the current user's role
5. THE Admin_Panel SHALL display a dashboard home screen showing counts of: published pages, published posts per type, total media files, and registered users
6. THE Admin_Panel SHALL display loading states while data is being fetched
7. WHEN an API request fails, THE Admin_Panel SHALL display a user-friendly error message without crashing the interface

---

### Requirement 11: Public Frontend

**User Story:** As a site visitor, I want to view published content on a clean public-facing website, so that I can access the site's information.

#### Acceptance Criteria

1. THE Frontend_App SHALL render all published Pages at their respective slug URLs
2. THE Frontend_App SHALL render the homepage at the root URL using the configuration managed by the Homepage_Manager
3. THE Frontend_App SHALL render public listing pages for Blog, News, and Events with pagination (default 10 items per page)
4. THE Frontend_App SHALL render individual post detail pages for all published posts
5. THE Frontend_App SHALL render the header navigation menu and footer navigation menu from menus assigned to those positions
6. THE Frontend_App SHALL use Plus Jakarta Sans as the primary font family
7. WHEN a visitor requests a URL that does not correspond to a published page or post, THE Frontend_App SHALL return a 404 not found page
8. THE Frontend_App SHALL display SEO meta title and meta description tags in the HTML head for pages and posts that have them configured

