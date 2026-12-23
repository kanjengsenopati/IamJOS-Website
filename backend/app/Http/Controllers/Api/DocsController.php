<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DocGuide;
use App\Models\DocPage;
use App\Models\ProductVersion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class DocsController extends Controller
{
    public function hubPublic(Request $request): JsonResponse
    {
        $versions = ProductVersion::query()
            ->where('is_published', true)
            ->orderByDesc('is_default')
            ->orderBy('sort_order')
            ->orderByDesc('released_at')
            ->get();

        $requestedVersion = $request->query('version');
        $activeVersion = $requestedVersion
            ? $versions->firstWhere('version', $requestedVersion)
            : ($versions->firstWhere('is_default', true) ?? $versions->first());

        if (!$activeVersion) {
            return response()->json([
                'success' => true,
                'data' => [
                    'versions' => [],
                    'active_version' => null,
                    'guides' => [],
                    'search_results' => [],
                ],
            ]);
        }

        $guides = DocGuide::query()
            ->where('version_id', $activeVersion->id)
            ->where('is_published', true)
            ->with(['pages' => fn ($q) => $q->where('is_published', true)->orderBy('sort_order')->orderBy('id')])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $search = trim((string) $request->query('q', ''));
        $searchResults = [];
        if ($search !== '') {
            $needle = mb_strtolower($search);
            foreach ($guides as $guide) {
                foreach ($guide->pages as $page) {
                    $haystack = mb_strtolower(
                        implode(' ', [
                            $guide->title_id,
                            $guide->title_en,
                            $page->title_id,
                            $page->title_en,
                            strip_tags((string) $page->content_id),
                            strip_tags((string) $page->content_en),
                        ]),
                    );
                    if (str_contains($haystack, $needle)) {
                        $searchResults[] = [
                            'id' => $page->id,
                            'version' => $activeVersion->version,
                            'guide_slug' => $guide->slug,
                            'guide_title_id' => $guide->title_id,
                            'guide_title_en' => $guide->title_en,
                            'page_slug' => $page->slug,
                            'title_id' => $page->title_id,
                            'title_en' => $page->title_en,
                            'excerpt_id' => Str::limit(trim(strip_tags((string) $page->content_id)), 140),
                            'excerpt_en' => Str::limit(trim(strip_tags((string) $page->content_en)), 140),
                        ];
                    }
                }
            }
        }

        return response()->json([
            'success' => true,
            'data' => [
                'versions' => $versions,
                'active_version' => $activeVersion,
                'guides' => $guides->map(fn ($g) => [
                    'id' => $g->id,
                    'version_id' => $g->version_id,
                    'slug' => $g->slug,
                    'role_badge_id' => $g->role_badge_id,
                    'role_badge_en' => $g->role_badge_en,
                    'title_id' => $g->title_id,
                    'title_en' => $g->title_en,
                    'description_id' => $g->description_id,
                    'description_en' => $g->description_en,
                    'sort_order' => $g->sort_order,
                    'pages_count' => $g->pages->count(),
                    'first_page_slug' => $g->pages->first()?->slug,
                    'pages' => $g->pages->map(fn ($p) => [
                        'id' => $p->id,
                        'slug' => $p->slug,
                        'title_id' => $p->title_id,
                        'title_en' => $p->title_en,
                        'content_id' => $p->content_id,
                        'content_en' => $p->content_en,
                        'sort_order' => $p->sort_order,
                    ])->values(),
                ])->values(),
                'search_results' => $searchResults,
            ],
        ]);
    }

    public function showPagePublic(string $versionCode, string $guideSlug, ?string $pageSlug = null): JsonResponse
    {
        $versions = ProductVersion::query()
            ->where('is_published', true)
            ->orderByDesc('is_default')
            ->orderBy('sort_order')
            ->get();

        $activeVersion = $versions->firstWhere('version', $versionCode);
        if (!$activeVersion) {
            return response()->json(['success' => false, 'message' => 'Version not found'], 404);
        }

        $allGuides = DocGuide::query()
            ->where('version_id', $activeVersion->id)
            ->where('is_published', true)
            ->with(['pages' => fn ($q) => $q->where('is_published', true)->orderBy('sort_order')->orderBy('id')])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $guide = $allGuides->firstWhere('slug', $guideSlug);

        if (!$guide) {
            return response()->json(['success' => false, 'message' => 'Guide not found'], 404);
        }

        $pages = $guide->pages->values();
        $activePage = $pageSlug
            ? $pages->firstWhere('slug', $pageSlug)
            : $pages->first();

        if (!$activePage) {
            return response()->json(['success' => false, 'message' => 'Documentation page not found'], 404);
        }

        $currentIndex = $pages->search(fn ($p) => $p->id === $activePage->id);
        $prevPage = $currentIndex !== false && $currentIndex > 0 ? $pages[$currentIndex - 1] : null;
        $nextPage = $currentIndex !== false && $currentIndex < $pages->count() - 1 ? $pages[$currentIndex + 1] : null;

        return response()->json([
            'success' => true,
            'data' => [
                'versions' => $versions,
                'active_version' => $activeVersion,
                'all_guides' => $allGuides->map(fn ($g) => [
                    'id' => $g->id,
                    'version_id' => $g->version_id,
                    'slug' => $g->slug,
                    'role_badge_id' => $g->role_badge_id,
                    'role_badge_en' => $g->role_badge_en,
                    'title_id' => $g->title_id,
                    'title_en' => $g->title_en,
                    'description_id' => $g->description_id,
                    'description_en' => $g->description_en,
                    'sort_order' => $g->sort_order,
                    'pages_count' => $g->pages->count(),
                    'first_page_slug' => $g->pages->first()?->slug,
                    'pages' => $g->pages->map(fn ($p) => [
                        'id' => $p->id,
                        'slug' => $p->slug,
                        'title_id' => $p->title_id,
                        'title_en' => $p->title_en,
                        'content_id' => $p->content_id,
                        'content_en' => $p->content_en,
                        'sort_order' => $p->sort_order,
                    ])->values(),
                ])->values(),
                'guide' => [
                    'id' => $guide->id,
                    'slug' => $guide->slug,
                    'role_badge_id' => $guide->role_badge_id,
                    'role_badge_en' => $guide->role_badge_en,
                    'title_id' => $guide->title_id,
                    'title_en' => $guide->title_en,
                    'description_id' => $guide->description_id,
                    'description_en' => $guide->description_en,
                ],
                'pages' => $pages->map(fn ($p) => [
                    'id' => $p->id,
                    'slug' => $p->slug,
                    'title_id' => $p->title_id,
                    'title_en' => $p->title_en,
                    'sort_order' => $p->sort_order,
                ])->values(),
                'page' => $activePage,
                'prev_page' => $prevPage ? [
                    'slug' => $prevPage->slug,
                    'title_id' => $prevPage->title_id,
                    'title_en' => $prevPage->title_en,
                ] : null,
                'next_page' => $nextPage ? [
                    'slug' => $nextPage->slug,
                    'title_id' => $nextPage->title_id,
                    'title_en' => $nextPage->title_en,
                ] : null,
            ],
        ]);
    }

    // ── Admin CRUD: Guides ───────────────────────────────────────────────────

    public function indexGuides(Request $request): JsonResponse
    {
        $query = DocGuide::query()
            ->with(['pages' => fn ($q) => $q->orderBy('sort_order')->orderBy('id')])
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($request->filled('version_id')) {
            $query->where('version_id', (int) $request->query('version_id'));
        }

        return response()->json([
            'success' => true,
            'data' => $query->get(),
        ]);
    }

    public function storeGuide(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'version_id' => ['required', 'integer', 'exists:product_versions,id'],
            'slug' => [
                'nullable',
                'string',
                'max:120',
                Rule::unique('doc_guides', 'slug')->where('version_id', $request->input('version_id')),
            ],
            'role_badge_id' => ['nullable', 'string', 'max:80'],
            'role_badge_en' => ['nullable', 'string', 'max:80'],
            'title_id' => ['required', 'string', 'max:200'],
            'title_en' => ['nullable', 'string', 'max:200'],
            'description_id' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        $validated['slug'] = !empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['title_id']);

        $guide = DocGuide::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Panduan dokumentasi berhasil ditambahkan.',
            'data' => $guide->load('pages'),
        ], 201);
    }

    public function updateGuide(Request $request, DocGuide $docGuide): JsonResponse
    {
        $validated = $request->validate([
            'slug' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('doc_guides', 'slug')
                    ->where('version_id', $docGuide->version_id)
                    ->ignore($docGuide->id),
            ],
            'role_badge_id' => ['nullable', 'string', 'max:80'],
            'role_badge_en' => ['nullable', 'string', 'max:80'],
            'title_id' => ['sometimes', 'required', 'string', 'max:200'],
            'title_en' => ['nullable', 'string', 'max:200'],
            'description_id' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        $docGuide->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Panduan dokumentasi berhasil diperbarui.',
            'data' => $docGuide->fresh()->load('pages'),
        ]);
    }

    public function destroyGuide(DocGuide $docGuide): JsonResponse
    {
        $docGuide->delete();

        return response()->json([
            'success' => true,
            'message' => 'Panduan dokumentasi berhasil dihapus.',
        ]);
    }

    // ── Admin CRUD: Pages (Chapters) ─────────────────────────────────────────

    public function storePage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'guide_id' => ['required', 'integer', 'exists:doc_guides,id'],
            'slug' => [
                'nullable',
                'string',
                'max:160',
                Rule::unique('doc_pages', 'slug')->where('guide_id', $request->input('guide_id')),
            ],
            'title_id' => ['required', 'string', 'max:240'],
            'title_en' => ['nullable', 'string', 'max:240'],
            'content_id' => ['nullable', 'string'],
            'content_en' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        $validated['slug'] = !empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['title_id']);

        $page = DocPage::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Bab tutorial berhasil ditambahkan.',
            'data' => $page,
        ], 201);
    }

    public function updatePage(Request $request, DocPage $docPage): JsonResponse
    {
        $validated = $request->validate([
            'slug' => [
                'sometimes',
                'required',
                'string',
                'max:160',
                Rule::unique('doc_pages', 'slug')
                    ->where('guide_id', $docPage->guide_id)
                    ->ignore($docPage->id),
            ],
            'title_id' => ['sometimes', 'required', 'string', 'max:240'],
            'title_en' => ['nullable', 'string', 'max:240'],
            'content_id' => ['nullable', 'string'],
            'content_en' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        $docPage->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Bab tutorial berhasil diperbarui.',
            'data' => $docPage->fresh(),
        ]);
    }

    public function destroyPage(DocPage $docPage): JsonResponse
    {
        $docPage->delete();

        return response()->json([
            'success' => true,
            'message' => 'Bab tutorial berhasil dihapus.',
        ]);
    }
}
