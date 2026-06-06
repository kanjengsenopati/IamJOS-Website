// Main components
export { default as UsersPage } from './components/UsersPage'
export { UserFormModal } from './components/UserFormModal'
export { RoleBadge } from './components/RoleBadge'
export { ConfirmDeactivateModal } from './components/ConfirmDeactivateModal'
export { default as UserManagementTest } from './components/UserManagementTest'
export { UserManagementErrorBoundary } from './components/UserManagementErrorBoundary'

// Hooks
export { useUsers } from './hooks/useUsers'

// Services and types
export { userService } from './services/userService'
export type { CreateUserPayload, UpdateUserPayload } from './services/userService'