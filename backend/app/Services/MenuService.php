<?php

namespace App\Services;

use App\Models\Menu;
use App\Models\MenuItem;
use Illuminate\Support\Facades\DB;

class MenuService
{
    /**
     * Create a new menu.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Menu
    {
        return Menu::create($data);
    }

    /**
     * Update an existing menu.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Menu $menu, array $data): Menu
    {
        $menu->update($data);

        return $menu->fresh();
    }

    /**
     * Delete a menu (cascade deletes items via FK).
     */
    public function delete(Menu $menu): void
    {
        $menu->delete();
    }

    /**
     * Add a new item to a menu.
     *
     * Validates that parent_id (if provided) is a top-level item (no parent),
     * ensuring children are max level 2.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws \InvalidArgumentException
     */
    public function addItem(Menu $menu, array $data): MenuItem
    {
        if (! empty($data['parent_id'])) {
            $parent = MenuItem::where('id', $data['parent_id'])
                ->where('menu_id', $menu->id)
                ->firstOrFail();

            if ($parent->parent_id !== null) {
                throw new \InvalidArgumentException('Cannot nest items deeper than level 2.');
            }
        }

        if (! isset($data['sort_order'])) {
            $maxOrder = MenuItem::where('menu_id', $menu->id)->max('sort_order');
            $data['sort_order'] = ($maxOrder === null ? -1 : $maxOrder) + 1;
        }

        return MenuItem::create(array_merge($data, ['menu_id' => $menu->id]));
    }

    /**
     * Update a menu item.
     *
     * @param  array<string, mixed>  $data
     */
    public function updateItem(MenuItem $item, array $data): MenuItem
    {
        $item->update($data);

        return $item->fresh();
    }

    /**
     * Delete a menu item.
     */
    public function deleteItem(MenuItem $item): void
    {
        $item->delete();
    }

    /**
     * Reorder menu items by updating sort_order to match the provided ID sequence.
     *
     * @param  array<int, int>  $orderedIds
     */
    public function reorderItems(Menu $menu, array $orderedIds): void
    {
        DB::transaction(function () use ($menu, $orderedIds) {
            foreach ($orderedIds as $index => $id) {
                MenuItem::where('id', $id)
                    ->where('menu_id', $menu->id)
                    ->update(['sort_order' => $index]);
            }
        });
    }

    /**
     * Assign a position to a menu, unassigning any existing menu at that position.
     *
     * Only 'header', 'sidebar', and 'footer' are exclusive positions.
     */
    public function assignPosition(Menu $menu, string $position): Menu
    {
        if (in_array($position, ['header', 'sidebar', 'footer'], true)) {
            Menu::where('position', $position)
                ->where('id', '!=', $menu->id)
                ->update(['position' => null]);
        }

        $menu->update(['position' => $position]);

        return $menu->fresh();
    }

    /**
     * Load a menu with its nested item hierarchy (top-level items + their children).
     */
    public function getWithNestedItems(Menu $menu): Menu
    {
        $menu->load([
            'items'          => fn ($q) => $q->whereNull('parent_id'),
            'items.children',
        ]);

        return $menu;
    }

    /**
     * Find a menu by position, with nested items eager-loaded.
     */
    public function byPosition(string $position): ?Menu
    {
        return Menu::where('position', $position)
            ->with([
                'items'          => fn ($q) => $q->whereNull('parent_id'),
                'items.children',
            ])
            ->first();
    }
}
