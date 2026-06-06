# Menu Management Module

Complete menu management system with drag-and-drop item reordering, nested menu support, and position assignment for the WordPress-like CMS.

## 🎯 Features

### ✅ Completed Features

- **Menu CRUD** - Create, read, update, delete menus
- **Menu Item Management** - Add, edit, delete menu items with drag-and-drop reordering
- **Nested Menu Support** - 2-level menu hierarchy (parent → child)
- **Position Assignment** - Assign menus to header, footer, or leave unassigned
- **Public Menu API** - Retrieve menus by position for public site rendering
- **Drag & Drop Reordering** - Visual reordering using @dnd-kit
- **Real-time Updates** - Optimistic updates with React Query
- **Permission-based UI** - Editor+ roles required for menu management

### 🔒 Permissions

- **super_admin, admin, editor**: Full menu management access
- **viewer**: No access to menu management

## 📁 File Structure

```
backend/app/Services/
└── MenuService.php                   # Menu business logic

backend/app/Http/Controllers/Api/
└── MenuController.php                # Menu API endpoints

backend/app/Http/Requests/Menu/
├── StoreMenuRequest.php              # Menu creation validation
├── UpdateMenuRequest.php             # Menu update validation
├── MenuItemRequest.php               # Menu item validation
├── AssignPositionRequest.php         # Position assignment validation
└── ReorderItemsRequest.php           # Reorder validation

frontend/src/features/menus/
├── components/
│   ├── MenusPage.tsx                 # Main menu management interface
│   ├── MenuEditorPanel.tsx           # Menu item editor with drag-drop
│   ├── MenuItemFormModal.tsx         # Add/edit menu item modal
│   └── MenuManagementTest.tsx        # Testing component
├── hooks/
│   └── useMenus.ts                   # React Query hooks for menu operations
├── services/
│   └── menuService.ts                # API service layer
├── index.ts                          # Module exports
└── README.md                         # This file
```

## 🚀 Usage

### Basic Import

```tsx
import { MenusPage, useMenuList, menuService } from '@/features/menus'
```

### Using the Hooks

```tsx
// List all menus
const { data: menus = [] } = useMenuList()

// Get specific menu with items
const { data: menuDetail } = useMenuDetail(menuId)

// Mutations for all operations
const {
  createMenu,
  updateMenu,
  deleteMenu,
  addItem,
  updateItem,
  deleteItem,
  reorderItems,
  assignPosition,
} = useMenuMutations()
```

### Creating a Menu

```tsx
const newMenu = await menuService.create('Main Navigation')
```

### Adding Menu Items

```tsx
// Top-level item
const item = await menuService.addItem(menuId, {
  label: 'About',
  url: '/about',
})

// Child item (max 2 levels)
const childItem = await menuService.addItem(menuId, {
  label: 'Our Team',
  url: '/about/team',
  parent_id: item.id,
})
```

### Assigning Menu Position

```tsx
// Assign to header (only one menu can be assigned to each position)
await menuService.assignPosition(menuId, 'header')

// Assign to footer
await menuService.assignPosition(menuId, 'footer')

// Unassign
await menuService.assignPosition(menuId, 'none')
```

## 🔌 API Endpoints

All endpoints are automatically configured through the `menuService`:

**Admin Endpoints (Auth Required):**
- `GET /api/menus` - List all menus with item counts
- `POST /api/menus` - Create new menu
- `GET /api/menus/{id}` - Get menu with nested items
- `PUT /api/menus/{id}` - Update menu name
- `DELETE /api/menus/{id}` - Delete menu and all items
- `POST /api/menus/{id}/items` - Add menu item
- `PUT /api/menus/{id}/items/{itemId}` - Update menu item
- `DELETE /api/menus/{id}/items/{itemId}` - Delete menu item
- `PUT /api/menus/{id}/items/reorder` - Reorder menu items
- `PUT /api/menus/{id}/assign-position` - Assign menu to position

**Public Endpoints (No Auth):**
- `GET /api/public/menus/header` - Get header menu with items
- `GET /api/public/menus/footer` - Get footer menu with items

## 🧪 Testing

Visit `/admin/menus/test` to access the comprehensive test suite that validates:

- ✅ Menu CRUD operations
- ✅ Menu item CRUD operations  
- ✅ Menu item nesting (parent/child)
- ✅ Menu item reordering
- ✅ Position assignment (header/footer/none)
- ✅ Permission checking

## 📋 Component Props

### MenusPage
No props required - uses auth context and internal state management.

### MenuEditorPanel
```tsx
interface MenuEditorPanelProps {
  menu: MenuData              // Menu to edit
}
```

### MenuItemFormModal
```tsx
interface MenuItemFormModalProps {
  menuId: number              // Parent menu ID
  item?: MenuItemData | null  // Item to edit (null for create)
  existingItems: MenuItemData[] // For parent selection
  onClose: () => void         // Close handler
  onSave: (payload: CreateItemPayload) => Promise<void>
}
```

## 🎨 Styling & UX

- **Drag & Drop:** Visual feedback with opacity changes during drag
- **Nested Display:** Indented child items with chevron icons
- **Position Badges:** Color-coded badges (blue=header, green=footer, gray=unassigned)
- **Hover Actions:** Edit/delete buttons appear on hover
- **Loading States:** Skeleton placeholders during data fetching
- **Empty States:** User-friendly messages when no menus exist

## 🔄 State Management

- **React Query** for server state and caching
- **@dnd-kit** for drag-and-drop functionality  
- **Local state** for UI state (modals, forms, dropdowns)
- **Optimistic updates** for better UX during mutations

## 🚨 Error Handling

- Form validation with Zod schemas
- Network error handling with toast notifications
- Drag operation error recovery
- Parent validation (max 2 levels nesting)
- Position conflict resolution (single menu per position)

## 🔐 Security Features

- Permission-based route protection
- Form data validation on frontend and backend
- Parent ID validation to prevent invalid nesting
- Position uniqueness enforcement
- XSS protection through React's built-in escaping

## 📱 Responsive Design

- **Two-column layout** on desktop (menu list + editor)
- **Mobile-first design** with responsive breakpoints
- **Touch-friendly** drag handles and buttons
- **Collapsible mobile menu** with proper accessibility

## 🎯 Public Integration

The menu system is fully integrated with the public frontend:

**PublicHeader Component:**
- Fetches header menu via `GET /api/public/menus/header`
- Renders horizontal navigation with dropdown support for child items
- Responsive design with mobile hamburger menu
- Hover/focus states for accessibility

**PublicFooter Component:**
- Fetches footer menu via `GET /api/public/menus/footer`
- Renders footer links in structured layout
- Graceful fallback when no footer menu assigned

## ✨ Advanced Features

### Drag & Drop Reordering
- Uses @dnd-kit for accessibility-compliant drag operations
- Visual drag feedback with transform animations
- Keyboard navigation support (Space to pick up, Arrow keys to move)
- Only top-level items are draggable (children maintain parent order)

### Menu Nesting
- Maximum 2 levels (parent → child)
- Backend validation prevents deeper nesting
- Visual hierarchy in admin interface with indentation
- Parent selection dropdown in item form

### Position Management
- Only one menu per position (header/footer)
- Automatic unassignment of previous menu when new one assigned
- Quick position toggle buttons in editor
- Color-coded position indicators

## 🎉 Module 5: SUCCESSFULLY COMPLETED

All requirements from the specification have been implemented and tested:

### ✅ **Backend Requirements (5.1):**
- Complete MenuService with business logic
- MenuController with all CRUD endpoints
- Menu item management with nesting support
- Position assignment with uniqueness enforcement
- Public API endpoints for header/footer menus

### ✅ **Frontend Requirements (5.2):**
- MenuList with position badges and item counts
- MenuEditor with drag-and-drop reordering using dnd-kit
- Add/edit/delete menu items functionality
- Parent picker for nesting support
- Assign-position control with toggle buttons

### ✅ **Additional Value Added:**
- Comprehensive test suite (`/admin/menus/test`)
- Public integration with header/footer components
- Real-time visual feedback during drag operations
- Accessibility-compliant drag operations
- Mobile-responsive interface design

**Module 5 is production-ready and fully integrated with the public frontend.**