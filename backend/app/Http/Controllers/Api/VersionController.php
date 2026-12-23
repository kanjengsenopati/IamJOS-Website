<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DocGuide;
use App\Models\DocPage;
use App\Models\ProductVersion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class VersionController extends Controller
{
    public function indexPublic(): JsonResponse
    {
        $versions = ProductVersion::query()
            ->where('is_published', true)
            ->withCount(['guides' => fn ($q) => $q->where('is_published', true)])
            ->orderByDesc('is_default')
            ->orderBy('sort_order')
            ->orderByDesc('released_at')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $versions,
        ]);
    }

    public function index(): JsonResponse
    {
        $versions = ProductVersion::query()
            ->withCount('guides')
            ->orderByDesc('is_default')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $versions,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'version' => ['required', 'string', 'max:40', 'unique:product_versions,version'],
            'label' => ['required', 'string', 'max:120'],
            'status' => ['nullable', Rule::in(['current', 'lts', 'beta', 'legacy'])],
            'is_default' => ['nullable', 'boolean'],
            'released_at' => ['nullable', 'date'],
            'summary_id' => ['nullable', 'string'],
            'summary_en' => ['nullable', 'string'],
            'changelog_id' => ['nullable', 'string'],
            'changelog_en' => ['nullable', 'string'],
            'download_url' => ['nullable', 'string', 'max:255'],
            'upgrade_guide_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        if (!empty($validated['is_default'])) {
            ProductVersion::query()->update(['is_default' => false]);
        }

        $version = ProductVersion::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Versi rilis berhasil ditambahkan.',
            'data' => $version->loadCount('guides'),
        ], 201);
    }

    public function update(Request $request, ProductVersion $version): JsonResponse
    {
        $validated = $request->validate([
            'version' => ['sometimes', 'required', 'string', 'max:40', Rule::unique('product_versions', 'version')->ignore($version->id)],
            'label' => ['sometimes', 'required', 'string', 'max:120'],
            'status' => ['nullable', Rule::in(['current', 'lts', 'beta', 'legacy'])],
            'is_default' => ['nullable', 'boolean'],
            'released_at' => ['nullable', 'date'],
            'summary_id' => ['nullable', 'string'],
            'summary_en' => ['nullable', 'string'],
            'changelog_id' => ['nullable', 'string'],
            'changelog_en' => ['nullable', 'string'],
            'download_url' => ['nullable', 'string', 'max:255'],
            'upgrade_guide_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        if (!empty($validated['is_default'])) {
            ProductVersion::query()->where('id', '!=', $version->id)->update(['is_default' => false]);
        }

        $version->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Versi rilis berhasil diperbarui.',
            'data' => $version->fresh()->loadCount('guides'),
        ]);
    }

    public function destroy(ProductVersion $version): JsonResponse
    {
        $version->delete();

        return response()->json([
            'success' => true,
            'message' => 'Versi rilis berhasil dihapus.',
        ]);
    }

    /**
     * Clone all DocGuides and DocPages from a source version into target version.
     */
    public function cloneDocs(Request $request, ProductVersion $version): JsonResponse
    {
        $validated = $request->validate([
            'source_version_id' => ['required', 'integer', 'exists:product_versions,id'],
            'replace_existing' => ['nullable', 'boolean'],
        ]);

        if ((int) $validated['source_version_id'] === $version->id) {
            return response()->json([
                'success' => false,
                'message' => 'Versi sumber dan versi tujuan tidak boleh sama.',
            ], 422);
        }

        $source = ProductVersion::with(['guides.pages'])->findOrFail($validated['source_version_id']);
        $clonedGuides = 0;
        $clonedPages = 0;

        DB::transaction(function () use ($source, $version, $validated, &$clonedGuides, &$clonedPages) {
            if (!empty($validated['replace_existing'])) {
                $version->guides()->delete();
            }

            foreach ($source->guides as $srcGuide) {
                $exists = $version->guides()->where('slug', $srcGuide->slug)->exists();
                if ($exists) {
                    continue;
                }

                $newGuide = DocGuide::create([
                    'version_id' => $version->id,
                    'slug' => $srcGuide->slug,
                    'role_badge_id' => $srcGuide->role_badge_id,
                    'role_badge_en' => $srcGuide->role_badge_en,
                    'title_id' => $srcGuide->title_id,
                    'title_en' => $srcGuide->title_en,
                    'description_id' => $srcGuide->description_id,
                    'description_en' => $srcGuide->description_en,
                    'sort_order' => $srcGuide->sort_order,
                    'is_published' => $srcGuide->is_published,
                ]);
                $clonedGuides++;

                foreach ($srcGuide->pages as $srcPage) {
                    DocPage::create([
                        'guide_id' => $newGuide->id,
                        'slug' => $srcPage->slug,
                        'title_id' => $srcPage->title_id,
                        'title_en' => $srcPage->title_en,
                        'content_id' => $srcPage->content_id,
                        'content_en' => $srcPage->content_en,
                        'sort_order' => $srcPage->sort_order,
                        'is_published' => $srcPage->is_published,
                    ]);
                    $clonedPages++;
                }
            }
        });

        return response()->json([
            'success' => true,
            'message' => "Berhasil menduplikasi {$clonedGuides} panduan dan {$clonedPages} bab tutorial ke {$version->version}.",
            'data' => [
                'cloned_guides' => $clonedGuides,
                'cloned_pages' => $clonedPages,
            ],
        ]);
    }
}
