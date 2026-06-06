<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Menu\AssignPositionRequest;
use App\Http\Requests\Menu\MenuItemRequest;
use App\Http\Requests\Menu\ReorderItemsRequest;
use App\Http\Requests\Menu\StoreMenuRequest;
use App\Http\Requests\Menu\UpdateMenuRequest;
use App\Models\Menu;
use App\Models\MenuItem;
use App\Services\MenuService;
use Illuminate\Http\JsonResponse;

class MenuController extends Controller
{
    public function __construct(private readonly MenuService $menuService)
    {
        $this->middleware('permission:menus.view')->only(['index', 'show']);
        $this->middleware('permission:menus.create')->only(['store']);
        $this->middleware('permission:menus.edit')->only(['update', 'addItem', 'reorderItems', 'updateItem', 'assignPosition']);
        $this->middleware('permission:menus.delete')->only(['destroy', 'deleteItem']);
    }

    /**
     * List all menus with item counts.
     */
    public function index(): JsonResponse
    {
        $menus = Menu::withCount('items')->get();

        return response()->json([
            'success' => true,
            'data'    => $menus,
        ]);
    }

    /**
     * Create a new menu.
     */
    public function store(StoreMenuRequest $request): JsonResponse
    {
        $menu = $this->menuService->create($request->validated());

        return response()->json([
            'success' => true,
            'data'    => $menu,
        ], 201);
    }

    /**
     * Show a menu with its nested items.
     */
    public function show(Menu $menu): JsonResponse
    {
        $menu = $this->menuService->getWithNestedItems($menu);

        return response()->json([
            'success' => true,
            'data'    => $this->formatMenu($menu),
        ]);
    }

    /**
     * Update a menu's details.
     */
    public function update(UpdateMenuRequest $request, Menu $menu): JsonResponse
    {
        $menu = $this->menuService->update($menu, $request->validated());

        return response()->json([
            'success' => true,
            'data'    => $menu,
        ]);
    }

    /**
     * Delete a menu and all its items.
     */
    public function destroy(Menu $menu): JsonResponse
    {
        $this->menuService->delete($menu);

        return response()->json([
            'success' => true,
            'message' => 'Menu deleted.',
        ]);
    }

    /**
     * Public endpoint: get a menu by its assigned position.
     */
    public function byPosition(string $position): JsonResponse
    {
        $menu = $this->menuService->byPosition($position);

        if (! $menu) {
            return response()->json([
                'success' => true,
                'data'    => null,
            ]);
        }

        return response()->json([
            'success' => true,
            'data'    => $this->formatMenu($menu),
        ]);
    }

    /**
     * Add an item to a menu.
     */
    public function addItem(MenuItemRequest $request, Menu $menu): JsonResponse
    {
        $item = $this->menuService->addItem($menu, $request->validated());

        return response()->json([
            'success' => true,
            'data'    => $this->formatItem($item),
        ], 201);
    }

    /**
     * Reorder menu items.
     */
    public function reorderItems(ReorderItemsRequest $request, Menu $menu): JsonResponse
    {
        $this->menuService->reorderItems($menu, $request->ordered_ids);

        return $this->show($menu);
    }

    /**
     * Update a specific menu item.
     */
    public function updateItem(MenuItemRequest $request, Menu $menu, MenuItem $item): JsonResponse
    {
        if ($item->menu_id !== $menu->id) {
            abort(404);
        }

        $item = $this->menuService->updateItem($item, $request->validated());

        return response()->json([
            'success' => true,
            'data'    => $this->formatItem($item),
        ]);
    }

    /**
     * Delete a specific menu item.
     */
    public function deleteItem(Menu $menu, MenuItem $item): JsonResponse
    {
        if ($item->menu_id !== $menu->id) {
            abort(404);
        }

        $this->menuService->deleteItem($item);

        return response()->json([
            'success' => true,
            'message' => 'Item deleted.',
        ]);
    }

    /**
     * Assign or unassign a position for a menu.
     */
    public function assignPosition(AssignPositionRequest $request, Menu $menu): JsonResponse
    {
        $position = $request->position;

        if ($position === 'none') {
            $menu->update(['position' => null]);
            $menu->refresh();
        } else {
            $menu = $this->menuService->assignPosition($menu, $position);
        }

        return response()->json([
            'success' => true,
            'data'    => $menu,
        ]);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    /**
     * Format a menu with its nested items for API responses.
     *
     * @return array<string, mixed>
     */
    private function formatMenu(Menu $menu): array
    {
        return [
            'id'         => $menu->id,
            'name'       => $menu->name,
            'position'   => $menu->position,
            'created_at' => $menu->created_at,
            'updated_at' => $menu->updated_at,
            'items'      => $menu->items->map(fn (MenuItem $item) => $this->formatItem($item))->values()->all(),
        ];
    }

    /**
     * Format a single menu item, including its children collection.
     *
     * @return array<string, mixed>
     */
    private function formatItem(MenuItem $item): array
    {
        return [
            'id'         => $item->id,
            'menu_id'    => $item->menu_id,
            'parent_id'  => $item->parent_id,
            'label'      => $item->label,
            'url'        => $item->url,
            'sort_order' => $item->sort_order,
            'children'   => $item->relationLoaded('children')
                ? $item->children->map(fn (MenuItem $child) => $this->formatItem($child))->values()->all()
                : [],
        ];
    }
}
