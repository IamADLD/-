<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ReportsTest extends TestCase
{
    use RefreshDatabase;

    protected function actingOwner(): void
    {
        $user = User::factory()->create([
            'role' => 'owner',
            'password' => Hash::make('password'),
        ]);
        $this->actingAs($user);
    }

    public function test_owner_can_get_orders_pdf()
    {
        $this->actingOwner();
        $this->get('/api/reports/orders/pdf')->assertOk()->assertHeader('content-type', 'application/pdf');
    }

    public function test_owner_can_get_orders_excel()
    {
        $this->actingOwner();
        $this->get('/api/reports/orders/excel')->assertOk();
    }

    public function test_guest_cannot_get_reports()
    {
        $this->getJson('/api/reports/orders/pdf')->assertStatus(401);
    }
}
