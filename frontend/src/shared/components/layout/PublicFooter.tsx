import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { publicApiClient } from '@/api/client'
import type { ApiSuccessResponse, MenuData, MenuItemData } from '@/shared/types'

export function PublicFooter() {
  const year = new Date().getFullYear()

  // Fetch footer menu dynamically
  const { data: footerMenu } = useQuery({
    queryKey: ['public-menu', 'footer'],
    queryFn: () =>
      publicApiClient
        .get<ApiSuccessResponse<MenuData>>('/menus/footer')
        .then((res) => res.data.data)
        .catch(() => null), // Gracefully handle if no menu exists
  })

  const menuItems = footerMenu?.items ?? []

  return (
    <footer className="border-t border-neutral-100 bg-neutral-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-bold text-neutral-900 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
                <span className="text-xs font-bold text-white">IJ</span>
              </div>
              <span>IamJOS</span>
            </div>
            <p className="text-sm text-neutral-500">IamJOS (Integrated Management of Journal System) adalah platform modern untuk manajemen jurnal ilmiah yang mendukung open access dan kualitas publikasi tinggi.</p>
          </div>
          
          {menuItems.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-neutral-800 mb-3">Navigation</h3>
              <ul className="space-y-2">
                {menuItems.map((item: MenuItemData) => (
                  <li key={item.id}>
                    <Link 
                      to={item.url} 
                      className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          <div>
            <h3 className="text-sm font-semibold text-neutral-800 mb-3">Informasi</h3>
            <ul className="space-y-2">
              <li><Link to="/page/about-iamjos" className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors">Tentang IamJOS</Link></li>
              <li><Link to="/page/author-guidelines" className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors">Panduan Penulis</Link></li>
              <li><Link to="/page/peer-review-policy" className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors">Kebijakan Review</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-neutral-200 pt-6 text-center">
          <p className="text-xs text-neutral-400">&copy; {year} IamJOS. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
