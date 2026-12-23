<?php

namespace App\Http\Requests\Post;

use Illuminate\Foundation\Http\FormRequest;

class StorePostRequest extends FormRequest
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
            'type'                => ['required', 'string', 'in:blog,news,event'],
            'title'               => ['required', 'string', 'max:500'],
            'slug'                => ['nullable', 'string', 'max:200', 'regex:/^[a-z0-9-]+$/'],
            'excerpt'             => ['nullable', 'string', 'max:1000'],
            'content'             => ['nullable', 'string'],
            'status'              => ['nullable', 'string', 'in:draft,published'],
            'featured_image_id'   => ['nullable', 'integer', 'exists:media,id'],
            'meta_title'          => ['nullable', 'string', 'max:255'],
            'meta_description'    => ['nullable', 'string', 'max:500'],
            'event_start_date'    => ['nullable', 'date'],
            'event_end_date'      => ['nullable', 'date', 'after_or_equal:event_start_date'],
            'event_location'      => ['nullable', 'string', 'max:500'],
            'category_ids'        => ['nullable', 'array'],
            'category_ids.*'      => ['integer', 'exists:categories,id'],
            'tag_ids'             => ['nullable', 'array'],
            'tag_ids.*'           => ['integer', 'exists:tags,id'],
        ];
    }
}