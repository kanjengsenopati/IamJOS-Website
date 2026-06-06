import { useState } from 'react'
import { Navigation, TestTube, Plus } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { getPrimaryRole } from '@/shared/types'
import { useMenuList, useMenuMutations } from '../hooks/useMenus'
import { menuService } from '../services/menuService'
import type { MenuPosition } from '@/shared/types'

export default function MenuManagementTest() {
  const { user: currentUser } = useAuthStore()
  const primaryRole = currentUser ? getPrimaryRole(currentUser) : null
  const canManageMenus = primaryRole === 'super_admin' || primaryRole === 'admin' || primaryRole === 'editor'

  const [testResults, setTestResults] = useState<string[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const { data: menus = [] } = useMenuList()
  
  const addLog = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  const runTests = async () => {
    setIsRunning(true)
    setTestResults([])

    try {
      addLog('🚀 Starting Menu Management Tests...')

      // Test 1: List menus
      addLog('📋 Test 1: Fetching menus list...')
      try {
        const menusList = await menuService.list()
        addLog(`✅ Menus list fetched: ${menusList.length} menus found`)
      } catch (error) {
        addLog(`❌ Failed to fetch menus: ${error}`)
      }

      // Test 2: Create menu (only if admin)
      if (canManageMenus) {
        addLog('📝 Test 2: Creating test menu...')
        try {
          const testMenuName = 'Test Menu ' + Date.now()
          const newMenu = await menuService.create(testMenuName)
          addLog(`✅ Menu created successfully: ${newMenu.name} (ID: ${newMenu.id})`)

          // Test 3: Add menu item
          addLog('➕ Test 3: Adding menu item...')
          try {
            const newItem = await menuService.addItem(newMenu.id, {
              label: 'Test Item',
              url: '/test',
            })
            addLog(`✅ Menu item added successfully: ${newItem.label}`)

            // Test 4: Add child item
            addLog('🔗 Test 4: Adding child menu item...')
            try {
              const childItem = await menuService.addItem(newMenu.id, {
                label: 'Test Child Item',
                url: '/test-child',
                parent_id: newItem.id,
              })
              addLog(`✅ Child menu item added successfully: ${childItem.label}`)
            } catch (error) {
              addLog(`❌ Failed to add child item: ${error}`)
            }

            // Test 5: Update item
            addLog('✏️ Test 5: Updating menu item...')
            try {
              const updatedItem = await menuService.updateItem(newMenu.id, newItem.id, {
                label: 'Updated Test Item',
                url: '/updated-test',
              })
              addLog(`✅ Menu item updated successfully: ${updatedItem.label}`)
            } catch (error) {
              addLog(`❌ Failed to update item: ${error}`)
            }

            // Test 6: Assign position
            addLog('📍 Test 6: Assigning menu position...')
            try {
              const positionedMenu = await menuService.assignPosition(newMenu.id, 'header')
              addLog(`✅ Menu position assigned: ${positionedMenu.position}`)

              // Unassign position
              await menuService.assignPosition(newMenu.id, 'none')
              addLog(`✅ Menu position unassigned`)
            } catch (error) {
              addLog(`❌ Failed to assign position: ${error}`)
            }

          } catch (error) {
            addLog(`❌ Failed to add menu item: ${error}`)
          }

          // Test 7: Delete menu (cleanup)
          addLog('🗑️ Test 7: Deleting test menu...')
          try {
            await menuService.delete(newMenu.id)
            addLog(`✅ Test menu deleted successfully`)
          } catch (error) {
            addLog(`❌ Failed to delete menu: ${error}`)
          }

        } catch (error) {
          addLog(`❌ Failed to create test menu: ${error}`)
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
            <h1 className="text-2xl font-bold text-neutral-900">Menu Management Test Suite</h1>
          </div>
          <p className="text-sm text-neutral-500">
            Comprehensive testing of menu management functionality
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
              <span className="font-medium">Can Manage Menus:</span> 
              <span className={canManageMenus ? 'text-green-600' : 'text-red-600'}>
                {canManageMenus ? 'Yes' : 'No'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mb-6 rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Current System Status</h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">
                {menus.length}
              </div>
              <div className="text-sm text-neutral-500">Total Menus</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">
                {menus.filter(m => m.position === 'header').length}
              </div>
              <div className="text-sm text-neutral-500">Header Menu</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">
                {menus.filter(m => m.position === 'footer').length}
              </div>
              <div className="text-sm text-neutral-500">Footer Menu</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-900">
                {menus.reduce((acc, menu) => acc + (menu.items_count || 0), 0)}
              </div>
              <div className="text-sm text-neutral-500">Total Items</div>
            </div>
          </div>
        </div>

        {/* Current Menus Preview */}
        <div className="mb-6 rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Current Menus</h2>
          {menus.length === 0 ? (
            <div className="text-center py-8">
              <Navigation className="mx-auto h-12 w-12 text-neutral-400 mb-4" />
              <p className="text-sm text-neutral-500">No menus found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {menus.map((menu) => (
                <div key={menu.id} className="flex items-center justify-between p-3 border border-neutral-200 rounded-lg">
                  <div>
                    <h3 className="font-medium text-neutral-900">{menu.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                        menu.position === 'header' 
                          ? 'bg-blue-100 text-blue-700' 
                          : menu.position === 'footer'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-neutral-100 text-neutral-500'
                      }`}>
                        {menu.position || 'Unassigned'}
                      </span>
                      <span className="text-xs text-neutral-400">
                        {menu.items_count || 0} item{(menu.items_count || 0) !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
          
          {!canManageMenus && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Some tests will be skipped because you don't have menu management privileges. 
                To test full functionality, log in as a super_admin, admin, or editor user.
              </p>
            </div>
          )}
        </div>

        {/* Test Results */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Test Results</h2>
          
          {testResults.length === 0 ? (
            <div className="text-center py-8">
              <Navigation className="mx-auto h-12 w-12 text-neutral-400 mb-4" />
              <p className="text-sm text-neutral-500">No tests run yet. Click "Run Test Suite" to start.</p>
            </div>
          ) : (
            <div className="bg-neutral-900 rounded-lg p-4 font-mono text-sm max-h-96 overflow-y-auto">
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