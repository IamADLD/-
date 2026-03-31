<?php

namespace Tests\Feature;

use App\Models\Menu;
use App\Models\Table;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class RolePermissionsTest extends TestCase
{
    use RefreshDatabase;

    protected function acting(string $role): User
    {
        $user = User::factory()->create([
            'role' => $role,
            'password' => Hash::make('password'),
        ]);
        $this->actingAs($user);
        return $user;
    }

    public function test_cashier_can_manage_tables()
    {
        $this->acting('cashier');
        $this->postJson('/api/tables', ['table_number' => '10', 'passcode' => '1234', 'status' => 'available'])
            ->assertCreated();
        $table = Table::first();
        $this->patchJson("/api/tables/{$table->id}", ['status' => 'closed'])->assertOk();
        $this->deleteJson("/api/tables/{$table->id}")->assertNoContent();
    }

    public function test_kitchen_cannot_manage_tables()
    {
        $this->acting('kitchen');
        $this->postJson('/api/tables', ['table_number' => '11', 'passcode' => '2222', 'status' => 'available'])
            ->assertStatus(403);
    }

    public function test_bar_cannot_manage_menus()
    {
        $this->acting('bar');
        $this->postJson('/api/menus', ['name' => 'مشروبات', 'order' => 1, 'section' => 'bar'])
            ->assertStatus(403);
    }

    public function test_owner_can_access_orders()
    {
        $this->acting('owner');
        $this->getJson('/api/orders')->assertOk();
    }
}
