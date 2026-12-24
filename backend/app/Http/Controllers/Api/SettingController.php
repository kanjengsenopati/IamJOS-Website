<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    private const DEFAULTS = [
        'site_name'                   => 'IamJOS',
        'site_logo_url'               => '',
        'site_tagline'                => 'Infrastruktur Penerbitan Ilmiah',
        'site_tagline_en'             => 'Scholarly Infrastructure',
        'site_description'            => 'Fondasi teknologi terintegrasi untuk manajemen jurnal akademik, alur kerja editorial terstruktur, dan operasional penerbitan ilmiah institusional.',
        'site_description_en'         => 'Scholarly publishing technology infrastructure designed to support academic journal management, structured editorial workflows, and institutional publishing operations.',
        'contact_email'               => 'editorial@iamjos.org',
        'footer_copyright'            => 'IamJOS. Infrastruktur Penerbitan Ilmiah.',
        'footer_copyright_en'         => 'IamJOS. Scholarly Publishing Infrastructure.',
        'maintenance_mode'            => false,
        'maintenance_message'         => 'Situs sedang dalam mode pemeliharaan terjadwal.',
        'maintenance_message_en'      => 'The site is currently under scheduled maintenance.',
        'header_cta_label'            => 'Minta Demo',
        'header_cta_label_en'         => 'Request Demo',
        'header_cta_url'              => '/#demonstration',
        'footer_platform_title'       => 'Platform',
        'footer_platform_title_en'    => 'Platform',
        'footer_publications_title'   => 'Publikasi & Keterlibatan',
        'footer_publications_title_en'=> 'Publications & Engagement',
        'footer_disclaimer'           => 'Kapabilitas diklasifikasikan secara transparan tanpa klaim yang tidak terverifikasi.',
        'footer_disclaimer_en'        => 'Capabilities classified transparently without unverified claims.',
        'footer_partners_title'       => 'Mitra & Dukungan Ekosistem',
        'footer_partners_title_en'    => 'Ecosystem Partners',
        'footer_partners'             => [
            ['name' => '', 'logo_url' => '', 'link_url' => '', 'enabled' => true],
            ['name' => '', 'logo_url' => '', 'link_url' => '', 'enabled' => true],
            ['name' => '', 'logo_url' => '', 'link_url' => '', 'enabled' => true],
            ['name' => '', 'logo_url' => '', 'link_url' => '', 'enabled' => true],
        ],
    ];

    public function __construct()
    {
        $this->middleware('permission:settings.view')->only(['index']);
        $this->middleware('permission:settings.edit')->only(['update']);
    }

    /**
     * GET /api/settings — admin endpoint (super_admin).
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $this->loadSettings(),
        ]);
    }

    /**
     * GET /api/public/settings — public endpoint, no auth required.
     */
    public function showPublic(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $this->loadSettings(),
        ]);
    }

    /**
     * PUT /api/settings — admin endpoint (super_admin).
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'site_name'                    => ['sometimes', 'string', 'max:255'],
            'site_logo_url'                => ['sometimes', 'nullable', 'string', 'max:1000'],
            'site_tagline'                 => ['sometimes', 'nullable', 'string', 'max:255'],
            'site_tagline_en'              => ['sometimes', 'nullable', 'string', 'max:255'],
            'site_description'             => ['sometimes', 'nullable', 'string', 'max:1000'],
            'site_description_en'          => ['sometimes', 'nullable', 'string', 'max:1000'],
            'contact_email'                => ['sometimes', 'nullable', 'email', 'max:255'],
            'footer_copyright'             => ['sometimes', 'nullable', 'string', 'max:255'],
            'footer_copyright_en'          => ['sometimes', 'nullable', 'string', 'max:255'],
            'maintenance_mode'             => ['sometimes', 'boolean'],
            'maintenance_message'          => ['sometimes', 'nullable', 'string', 'max:500'],
            'maintenance_message_en'       => ['sometimes', 'nullable', 'string', 'max:500'],
            'header_cta_label'             => ['sometimes', 'nullable', 'string', 'max:100'],
            'header_cta_label_en'          => ['sometimes', 'nullable', 'string', 'max:100'],
            'header_cta_url'               => ['sometimes', 'nullable', 'string', 'max:500'],
            'footer_platform_title'        => ['sometimes', 'nullable', 'string', 'max:100'],
            'footer_platform_title_en'     => ['sometimes', 'nullable', 'string', 'max:100'],
            'footer_publications_title'    => ['sometimes', 'nullable', 'string', 'max:100'],
            'footer_publications_title_en' => ['sometimes', 'nullable', 'string', 'max:100'],
            'footer_disclaimer'            => ['sometimes', 'nullable', 'string', 'max:500'],
            'footer_disclaimer_en'         => ['sometimes', 'nullable', 'string', 'max:500'],
            'footer_partners_title'        => ['sometimes', 'nullable', 'string', 'max:120'],
            'footer_partners_title_en'     => ['sometimes', 'nullable', 'string', 'max:120'],
            'footer_partners'              => ['sometimes', 'array', 'max:4'],
            'footer_partners.*.name'       => ['nullable', 'string', 'max:100'],
            'footer_partners.*.logo_url'   => ['nullable', 'string', 'max:1000'],
            'footer_partners.*.link_url'   => ['nullable', 'string', 'max:1000'],
            'footer_partners.*.enabled'    => ['boolean'],
        ]);

        foreach ($validated as $key => $value) {
            if ($key === 'maintenance_mode') {
                Setting::setValue($key, $value ? '1' : '0');
            } elseif ($key === 'footer_partners') {
                Setting::setValue($key, json_encode($this->normalizePartners($value), JSON_UNESCAPED_SLASHES));
            } else {
                Setting::setValue($key, (string) ($value ?? ''));
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Settings updated.',
            'data'    => $this->loadSettings(),
        ]);
    }

    /**
     * Load all settings merged with defaults.
     *
     * @return array<string, mixed>
     */
    private function loadSettings(): array
    {
        $rows = Setting::all()->keyBy('key');
        $result = self::DEFAULTS;

        foreach (array_keys(self::DEFAULTS) as $key) {
            if ($rows->has($key)) {
                $raw = $rows->get($key)->value;
                if ($key === 'maintenance_mode') {
                    $result[$key] = in_array($raw, ['1', 'true', true, 1], true);
                } elseif ($key === 'footer_partners') {
                    $decoded = is_string($raw) ? json_decode($raw, true) : $raw;
                    $result[$key] = $this->normalizePartners(is_array($decoded) ? $decoded : []);
                } else {
                    $result[$key] = $raw;
                }
            }
        }

        $latest = Setting::max('updated_at');
        $result['updated_at'] = $latest;

        return $result;
    }

    /**
     * Ensure footer_partners always contains exactly 4 normalized partner slots.
     *
     * @param array<int, mixed> $partners
     * @return array<int, array{name: string, logo_url: string, link_url: string, enabled: bool}>
     */
    private function normalizePartners(array $partners): array
    {
        $normalized = [];
        for ($i = 0; $i < 4; $i++) {
            $item = is_array($partners[$i] ?? null) ? $partners[$i] : [];
            $normalized[] = [
                'name'     => (string) ($item['name'] ?? ''),
                'logo_url' => (string) ($item['logo_url'] ?? ''),
                'link_url' => (string) ($item['link_url'] ?? ''),
                'enabled'  => array_key_exists('enabled', $item) ? (bool) $item['enabled'] : true,
            ];
        }
        return $normalized;
    }
}
