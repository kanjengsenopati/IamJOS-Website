<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class FaqController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $perPage = min(100, max(5, (int) $request->query('per_page', 50)));
        $faqs = Faq::with('creator:id,name')
            ->ordered()
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $faqs
        ]);
    }

    public function indexPublic(): JsonResponse
    {
        $faqs = Faq::published()
            ->ordered()
            ->select(['id', 'question', 'question_en', 'answer', 'answer_en', 'order_index'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $faqs
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'question' => 'required|string|max:255',
            'question_en' => 'nullable|string|max:255',
            'answer' => 'required|string',
            'answer_en' => 'nullable|string',
            'order_index' => 'sometimes|integer|min:0',
            'status' => 'sometimes|in:draft,published',
        ]);

        $validated['created_by'] = auth('api')->id();

        $faq = Faq::create($validated);
        $faq->load('creator:id,name');

        return response()->json([
            'success' => true,
            'message' => 'FAQ created successfully.',
            'data' => $faq
        ], 201);
    }

    public function show(Faq $faq): JsonResponse
    {
        $faq->load('creator:id,name');

        return response()->json([
            'success' => true,
            'data' => $faq
        ]);
    }

    public function update(Request $request, Faq $faq): JsonResponse
    {
        $validated = $request->validate([
            'question' => 'sometimes|string|max:255',
            'question_en' => 'sometimes|nullable|string|max:255',
            'answer' => 'sometimes|string',
            'answer_en' => 'sometimes|nullable|string',
            'order_index' => 'sometimes|integer|min:0',
            'status' => 'sometimes|in:draft,published',
        ]);

        $faq->update($validated);
        $faq->load('creator:id,name');

        return response()->json([
            'success' => true,
            'message' => 'FAQ updated successfully.',
            'data' => $faq
        ]);
    }

    public function destroy(Faq $faq): JsonResponse
    {
        $faq->delete();

        return response()->json([
            'success' => true,
            'message' => 'FAQ deleted successfully.'
        ]);
    }

    public function reorder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'faqs' => 'required|array',
            'faqs.*.id' => 'required|exists:faqs,id',
            'faqs.*.order_index' => 'required|integer|min:0',
        ]);

        foreach ($validated['faqs'] as $faqData) {
            Faq::where('id', $faqData['id'])
                ->update(['order_index' => $faqData['order_index']]);
        }

        return response()->json([
            'success' => true,
            'message' => 'FAQ order updated successfully.'
        ]);
    }
}