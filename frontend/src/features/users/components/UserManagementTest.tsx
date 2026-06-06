import { useState } from 'react'
import { User, UserPlus, TestTube } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { getPrimaryRole } from '@/shared/types'
import { useUsers } from '../hooks/useUsers'
import { userService } from '../services/userService'
import type { CreateUserPayload } from '../services/userService'

export default function UserManagementTest() {
  const { user: currentUser } = useAuthStore()
  const primaryRole = currentUser ? getPrimaryRole(currentUser) : null
  const canManageUsers = primaryRole === 'super_admin' || primaryRole === 'admin'

  const [testResults, setTestResults] = useState<string[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const { query } = useUsers()

  const addLog = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  const runTests = async () => {
    setIsRunning(true)
    setTestResults([])

    try {
      addLog('🚀 Starting User Management Tests...')

      // Test 1: List users
      addLog('📋 Test 1: Fetching users list...')
      try {
        const usersData = await userService.list(1, '')
        addLog(`✅ Users list fetched: ${usersData.data.length} users found`)
      } catch (error) {
        addLog(`❌ Failed to fetch users: ${error}`)
      }

      // Test 2: Search users
      addLog('🔍 Test 2: Searching users...')
      try {
        const searchData = await userService.list(1, 'test')
        addLog(`✅ Search completed: ${searchData.data.length} users found for "test"`)
      } catch (error) {
        addLog(`❌ Failed to search users: ${error}`)
      }

      // Test 3: Create user (only if admin)
      if (canManageUsers) {
        addLog('👤 Test 3: Creating test user...')
        try {
          const testUser: CreateUserPayload = {
            name: 'Test User ' + Date.now(),
            email: `test${Date.now()}@example.com`,
            password: 'testpass123',
            password_confirmation: 'testpass123',
            role: 'viewer'
          }
          
          const newUser = await userService.create(testUser)
          addLog(`✅ User created successfully: ${newUser.name} (ID: ${newUser.id})`)

          // Test 4: Update user
          addLog('✏️ Test 4: Updating test user...')
          try {
            const updatedUser = await userService.update(newUser.id, {
              name: newUser.name + ' (Updated)',
              is_active: true
            })
            addLog(`✅ User updated successfully: ${updatedUser.name}`)
          } catch (error) {
            addLog(`❌ Failed to update user: ${error}`)
          }

          // Test 5: Assign role
          addLog('🔒 Test 5: Assigning role...')
          try {
            const roleUpdatedUser = await userService.assignRole(newUser.id, 'editor')
            addLog(`✅ Role assigned successfully: ${roleUpdatedUser.roles[0]}`)
          } catch (error) {
            addLog(`❌ Failed to assign role: ${error}`)
          }

          // Test 6: Deactivate user
          addLog('🗑️ Test 6: Deactivating test user...')
          try {
            await userService.deactivate(newUser.id)
            addLog(`✅ User deactivated successfully`)
          } catch (error) {
            addLog(`❌ Failed to deactivate user: ${error}`)
          }

        } catch (error) {
          addLog(`❌ Failed to create test user: ${error}`)
        }
      } else {
        addLog('⚠️ Skipping admin-only tests (insufficient permissions)')
      }

      addLog('🎉 All tests completed!')

    } catch (error) {
      addLog(`💥 Test suite failed: ${error}`)
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <div className="min-h-full bg-neutral-50">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <TestTube className="h-6 w-6 text-primary-600" />
            <h1 className="text-2xl font-bold text-neutral-900">User Management Test Suite</h1>
          </div>
          <p className="text-sm text-neutral-500">
            Comprehensive testing of user management functionality
          </p>
        </div>

        {/* Current User Info */}
        <div className="mb-6 rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Current User Information</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Name:</span> {currentUser?.name}
            </div>
            <div>
              <span className="font-medium">Email:</span> {currentUser?.email}
            </div>
            <div>
              <span className="font-medium">Role:</span> {primaryRole}
            </div>
            <div>
              <span className="font-medium">Can Manage Users:</span> 
              <span className={canManageUsers ? 'text-green-600' : 'text-red-600'}>
                {canManageUsers ? 'Yes' : 'No'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mb-6 rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Current System Status</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">
                {query.data?.meta.total ?? '...'}
              </div>
              <div className="text-sm text-neutral-500">Total Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">
                {query.isLoading ? '...' : query.isError ? 'Error' : 'Ready'}
              </div>
              <div className="text-sm text-neutral-500">API Status</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">
                {query.data?.data.length ?? '...'}
              </div>
              <div className="text-sm text-neutral-500">Users on Page</div>
            </div>
          </div>
        </div>

        {/* Test Controls */}
        <div className="mb-6 rounded-xl border border-neutral-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Test Controls</h2>
            <button
              onClick={runTests}
              disabled={isRunning}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <TestTube size={16} />
              {isRunning ? 'Running Tests...' : 'Run Test Suite'}
            </button>
          </div>
          
          {!canManageUsers && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Some tests will be skipped because you don't have admin privileges. 
                To test full functionality, log in as a super_admin or admin user.
              </p>
            </div>
          )}
        </div>

        {/* Test Results */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Test Results</h2>
          
          {testResults.length === 0 ? (
            <div className="text-center py-8">
              <User className="mx-auto h-12 w-12 text-neutral-400 mb-4" />
              <p className="text-sm text-neutral-500">No tests run yet. Click "Run Test Suite" to start.</p>
            </div>
          ) : (
            <div className="bg-neutral-900 rounded-lg p-4 font-mono text-sm">
              {testResults.map((result, index) => (
                <div key={index} className="text-green-400 mb-1">
                  {result}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}