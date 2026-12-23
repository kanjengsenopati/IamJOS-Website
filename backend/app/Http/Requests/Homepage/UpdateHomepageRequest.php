<?php

namespace App\Http\Requests\Homepage;

use Illuminate\Foundation\Http\FormRequest;

class UpdateHomepageRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'hero_eyebrow'              => ['nullable', 'string', 'max:255'],
            'hero_title'                => ['nullable', 'string', 'max:255'],
            'hero_subtitle'             => ['nullable', 'string', 'max:500'],
            'hero_cta_label'            => ['nullable', 'string', 'max:100'],
            'hero_cta_url'              => ['nullable', 'string', 'max:500'],
            'hero_secondary_cta_label'  => ['nullable', 'string', 'max:100'],
            'hero_secondary_cta_url'    => ['nullable', 'string', 'max:500'],
            'hero_bg_preset'            => ['nullable', 'string', 'in:dark_blueprint,light_manuscript,editorial_photo'],
            'hero_bg_image_id'          => ['nullable', 'integer', 'exists:media,id'],
            'hero_bg_image_url'         => ['nullable', 'string', 'max:500'],
            'hero_grid_opacity'         => ['nullable', 'integer', 'min:0', 'max:100'],
            'hero_overlay_opacity'      => ['nullable', 'integer', 'min:20', 'max:95'],
            'hero_show_focus_panel'     => ['nullable', 'boolean'],
            'hero_text_animation'       => ['nullable', 'string', 'in:none,fade_up,word_reveal,typewriter,blur_in'],
            'hero_text_animation_speed' => ['nullable', 'string', 'in:slow,normal,fast'],

            'feature_block_1_enabled'   => ['nullable', 'boolean'],
            'feature_block_1_icon_id'   => ['nullable', 'integer', 'exists:media,id'],
            'feature_block_1_title'     => ['nullable', 'string', 'max:255'],
            'feature_block_1_desc'      => ['nullable', 'string'],

            'feature_block_2_enabled'   => ['nullable', 'boolean'],
            'feature_block_2_icon_id'   => ['nullable', 'integer', 'exists:media,id'],
            'feature_block_2_title'     => ['nullable', 'string', 'max:255'],
            'feature_block_2_desc'      => ['nullable', 'string'],

            'feature_block_3_enabled'   => ['nullable', 'boolean'],
            'feature_block_3_icon_id'   => ['nullable', 'integer', 'exists:media,id'],
            'feature_block_3_title'     => ['nullable', 'string', 'max:255'],
            'feature_block_3_desc'      => ['nullable', 'string'],

            'builder_layout'                          => ['nullable', 'array'],
            'sections_config'                         => ['nullable', 'array'],
            'sections_config.visibility'              => ['sometimes', 'array'],
            'sections_config.visibility.hero'         => ['sometimes', 'boolean'],
            'sections_config.visibility.promo'        => ['sometimes', 'boolean'],
            'sections_config.visibility.agenda'       => ['sometimes', 'boolean'],
            'sections_config.visibility.about'        => ['sometimes', 'boolean'],
            'sections_config.visibility.challenges'   => ['sometimes', 'boolean'],
            'sections_config.visibility.capabilities' => ['sometimes', 'boolean'],
            'sections_config.visibility.architecture' => ['sometimes', 'boolean'],
            'sections_config.visibility.ecosystem'    => ['sometimes', 'boolean'],
            'sections_config.visibility.why'          => ['sometimes', 'boolean'],
            'sections_config.visibility.publications' => ['sometimes', 'boolean'],
            'sections_config.visibility.faq'          => ['sometimes', 'boolean'],
            'sections_config.visibility.demo'         => ['sometimes', 'boolean'],
            'sections_config.layout'                  => ['sometimes', 'array'],
            'sections_config.layout.frontpage_news_layout' => [
                'sometimes',
                'string',
                'in:responsive_grid,editorial_magazine,asymmetric_grid,masonry_grid,horizontal_list,featured_hero,minimalist_archive,card_based,split_screen,magazine_discovery',
            ],
            'sections_config.layout.listing_news_layout' => [
                'sometimes',
                'string',
                'in:responsive_grid,editorial_magazine,asymmetric_grid,masonry_grid,horizontal_list,featured_hero,minimalist_archive,card_based,split_screen,magazine_discovery',
            ],
            'sections_config.id'                      => ['sometimes', 'array'],
            'sections_config.en'                      => ['sometimes', 'array'],
        ];
    }
}
