<?php

namespace App\Http\Controllers;

use App\Models\Menu;
use App\Http\Controllers\Concerns\LogsActivity;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class MenuController extends Controller
{
    use LogsActivity;

    public function index()
    {
        return Menu::with('items')->orderBy('order')->get();
    }

    public function publicIndex()
    {
        return Menu::where('is_active', true)
            ->with(['items' => function ($q) {
                $q->where('is_active', true);
            }])
            ->orderBy('order')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'order' => 'integer|min:0',
            'is_active' => 'boolean',
            'section' => 'required|in:kitchen,bar',
        ]);

        $menu = Menu::create([
            'name' => $data['name'],
            'slug' => Str::slug($data['name']).'-'.Str::random(4),
            'order' => $data['order'] ?? 0,
            'is_active' => $data['is_active'] ?? true,
            'section' => $data['section'] ?? 'kitchen',
        ]);

        $this->logActivity($request, 'menu.create', Menu::class, $menu->id, $data);
        return response()->json($menu, 201);
    }

    public function update(Request $request, Menu $menu)
    {
        $data = $request->validate([
            'name' => 'string|max:255',
            'order' => 'integer|min:0',
            'is_active' => 'boolean',
            'section' => 'in:kitchen,bar',
        ]);

        if (isset($data['name'])) {
            $data['slug'] = Str::slug($data['name']).'-'.Str::random(4);
        }

        $menu->update($data);
        $this->logActivity($request, 'menu.update', Menu::class, $menu->id, $data);
        return $menu->fresh();
    }

    public function destroy(Menu $menu)
    {
        $menu->delete();
        $this->logActivity(request(), 'menu.delete', Menu::class, $menu->id);
        return response()->noContent();
    }
}
