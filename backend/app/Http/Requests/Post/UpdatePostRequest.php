<?php

namespace App\Http\Requests\Post;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'type'                => ['sometimes', 'string', 'in:blog,news,event'],
            'title'               => ['sometimes', 'string', 'max:500'],
            'slug'                => ['sometimes', 'nullable', 'string', 'max:200', 'regex:/^[a-z0-9-]+$/'],
            'excerpt'             => ['sometimes', 'nullable', 'string', 'max:1000'],
            'content'             => ['sometimes', 'nullable', 'string'],
            'status'              => ['sometimes', 'nullable', 'string', 'in:draft,published'],
            'featured_image_id'   => ['sometimes', 'nullable', 'integer', 'exists:media,id'],
            'meta_title'          => ['sometimes', 'nullable', 'string', 'max:255'],
            'meta_description'    => ['sometimes', 'nullable', 'string', 'max:500'],
            'event_start_date'    => ['sometimes', 'nullable', 'date'],
            'event_end_date'      => ['sometimes', 'nullable', 'date', 'after_or_equal:event_start_date'],
            'event_location'      => ['sometimes', 'nullable', 'string', 'max:500'],
            'category_ids'        => ['sometimes', 'nullable', 'array'],
            'category_ids.*'      => ['integer', 'exists:categories,id'],
            'tag_ids'             => ['sometimes', 'nullable', 'array'],
            'tag_ids.*'           => ['integer', 'exists:tags,id'],
        ];
    }
}