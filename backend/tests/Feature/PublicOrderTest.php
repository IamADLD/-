<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\Menu;
use App\Models\Table;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_menus_are_accessible()
    {
        $menu = Menu::factory()->create(['is_active' => true]);
        Item::factory()->create(['menu_id' => $menu->id, 'is_active' => true]);

        $this->getJson('/api/menus/public')
            ->assertOk()
            ->assertJsonStructure([['id', 'name', 'items']]);
    }

    public function test_public_order_sets_section_from_items()
    {
        config(['broadcasting.default' => 'log']);
        $table = Table::factory()->create(['status' => 'available', 'passcode' => '1111']);
        $menuKitchen = Menu::factory()->create(['section' => 'kitchen']);
        $item = Item::factory()->create(['menu_id' => $menuKitchen->id, 'price' => 10]);

        $payload = [
            'table_number' => $table->table_number,
            'passcode' => '1111',
            'customer_name' => 'Tester',
            'phone' => '123',
            'channel' => 'dine_in',
            'payment_method' => 'cash',
            'items' => [
                ['item_id' => $item->id, 'quantity' => 1, 'price' => 10],
            ],
        ];

        $this->postJson('/api/orders/public', $payload)
            ->assertCreated()
            ->assertJsonFragment(['section' => 'kitchen']);
    }
}
