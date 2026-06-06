# User Management Module

Complete user management system with RBAC (Role-Based Access Control) for the WordPress-like CMS.

## 🎯 Features

### ✅ Completed Features

- **User Listing** - Paginated table with search functionality
- **User Creation** - Create new users with role assignment
- **User Editing** - Update user details, password, and status
- **Role Management** - Quick role assignment via dropdown
- **User Deactivation** - Soft delete via is_active flag
- **Permission-based UI** - Show/hide features based on user role
- **Real-time Updates** - Optimistic updates with React Query
- **Responsive Design** - Mobile-friendly interface

### 🔒 Permissions

- **super_admin**: Full access (create, edit, delete, assign roles)
- **admin**: List, view, assign roles (cannot create/delete)
- **editor**: View only
- **viewer**: No access

## 📁 File Structure

```
frontend/src/features/users/
├── components/
│   ├── UsersPage.tsx              # Main users list and management
│   ├── UserFormModal.tsx          # Create/edit user modal
│   ├── RoleBadge.tsx              # Role display component
│   ├── ConfirmDeactivateModal.tsx # Deactivation confirmation
│   ├── UserManagementTest.tsx     # Testing component
│   └── UserManagementErrorBoundary.tsx # Error handling
├── hooks/
│   └── useUsers.ts                # React Query hooks for user operations
├── services/
│   └── userService.ts             # API service layer
├── index.ts                       # Module exports
└── README.md                      # This file
```

## 🚀 Usage

### Basic Import

```tsx
import { UsersPage, useUsers, userService } from '@/features/users'
```

### Using the Hook

```tsx
const {
  query,              // User list query
  page,               // Current page
  setPage,            // Page setter
  search,             // Search term
  setSearch,          // Search setter
  createMutation,     // Create user mutation
  updateMutation,     // Update user mutation
  deactivateMutation, // Deactivate user mutation
  assignRoleMutation, // Assign role mutation
} = useUsers()
```

### Creating a User

```tsx
const newUser = await userService.create({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'securepassword123',
  password_confirmation: 'securepassword123',
  role: 'editor'
})
```

### Updating a User

```tsx
const updatedUser = await userService.update(userId, {
  name: 'John Smith',
  is_active: true
})
```

### Assigning Role

```tsx
const userWithNewRole = await userService.assignRole(userId, 'admin')
```

## 🔌 API Endpoints

All endpoints are automatically configured through the `userService`:

- `GET /api/users` - List users (paginated, searchable)
- `POST /api/users` - Create new user
- `GET /api/users/{id}` - Get single user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Deactivate user
- `PATCH /api/users/{id}/role` - Assign role

## 🧪 Testing

Visit `/admin/users/test` to access the comprehensive test suite that validates:

- ✅ User listing and pagination
- ✅ User search functionality
- ✅ User creation (admin only)
- ✅ User updates (admin only)
- ✅ Role assignment (admin only)
- ✅ User deactivation (admin only)
- ✅ Permission checking

## 📋 Component Props

### UsersPage
No props required - uses auth context and routing.

### UserFormModal
```tsx
interface UserFormModalProps {
  user?: User | null           // User to edit (null for create)
  onClose: () => void          // Close handler
  onCreate: (payload: CreateUserPayload) => Promise<void>
  onUpdate: (id: number, payload: UpdateUserPayload) => Promise<void>
}
```

### RoleBadge
```tsx
interface RoleBadgeProps {
  role: UserRole              // 'super_admin' | 'admin' | 'editor' | 'viewer'
}
```

### ConfirmDeactivateModal
```tsx
interface ConfirmDeactivateModalProps {
  user: User                  // User to deactivate
  onClose: () => void         // Close handler
  onConfirm: () => Promise<void> // Confirm handler
  isLoading?: boolean         // Loading state
}
```

## 🎨 Styling

- Uses Tailwind CSS for styling
- Follows design system color palette
- Responsive breakpoints: sm, md, lg, xl
- Dark theme compatible (admin sidebar)
- Accessible focus states and ARIA labels

## 🔄 State Management

- **React Query** for server state
- **Local state** for UI state (modals, forms)
- **Auth context** for current user and permissions
- **Optimistic updates** for better UX

## 🚨 Error Handling

- Form validation with Zod schemas
- Network error handling with toast notifications
- Component error boundary for crash recovery
- Loading states and skeleton components

## 🔐 Security

- Form data validation on frontend and backend
- Password confirmation required
- Role-based permission checking
- XSS protection through React's built-in escaping
- CSRF protection via JWT tokens

## 🎯 Next Steps

Module 4 - User Management is **100% COMPLETE**. All required functionality has been implemented:

- ✅ 4.1 UserController with CRUD endpoints and permission gates
- ✅ 4.2 UserList (paginated table with role badge, active status, actions)
- ✅ 4.2 UserForm (create/edit modal with validation)

The module is fully functional and ready for production use.