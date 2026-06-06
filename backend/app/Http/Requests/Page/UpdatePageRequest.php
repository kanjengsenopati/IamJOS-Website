<?php

namespace App\Http\Requests\Page;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePageRequest extends FormRequest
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
        $pageId = $this->route('page') ? $this->route('page')->id : null;
        
        return [
            'title'            => ['sometimes', 'string', 'max:500'],
            'slug'             => ['sometimes', 'nullable', 'string', 'max:200', 'regex:/^[a-z0-9-]+$/', 'unique:pages,slug,' . $pageId],
            'content'          => ['sometimes', 'nullable', 'string'],
            'builder_layout'   => ['sometimes', 'nullable', 'array'],
            'status'           => ['sometimes', 'nullable', 'string', 'in:draft,published'],
            'meta_title'       => ['sometimes', 'nullable', 'string', 'max:255'],
            'meta_description' => ['sometimes', 'nullable', 'string', 'max:500'],
        ];
    }
}
