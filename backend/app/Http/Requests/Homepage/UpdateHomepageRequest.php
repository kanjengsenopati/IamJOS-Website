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
            'hero_title'               => ['nullable', 'string', 'max:255'],
            'hero_subtitle'            => ['nullable', 'string', 'max:500'],
            'hero_cta_label'           => ['nullable', 'string', 'max:100'],
            'hero_cta_url'             => ['nullable', 'string', 'max:500'],
            'hero_bg_image_id'         => ['nullable', 'integer', 'exists:media,id'],

            'feature_block_1_enabled'  => ['nullable', 'boolean'],
            'feature_block_1_icon_id'  => ['nullable', 'integer', 'exists:media,id'],
            'feature_block_1_title'    => ['nullable', 'string', 'max:255'],
            'feature_block_1_desc'     => ['nullable', 'string'],

            'feature_block_2_enabled'  => ['nullable', 'boolean'],
            'feature_block_2_icon_id'  => ['nullable', 'integer', 'exists:media,id'],
            'feature_block_2_title'    => ['nullable', 'string', 'max:255'],
            'feature_block_2_desc'     => ['nullable', 'string'],

            'feature_block_3_enabled'  => ['nullable', 'boolean'],
            'feature_block_3_icon_id'  => ['nullable', 'integer', 'exists:media,id'],
            'feature_block_3_title'    => ['nullable', 'string', 'max:255'],
            'feature_block_3_desc'     => ['nullable', 'string'],

            'builder_layout'           => ['nullable', 'array'],
        ];
    }
}
