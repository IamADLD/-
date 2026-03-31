<?php

namespace Tests\Feature;

use App\Models\Menu;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ItemUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_cashier_can_upload_item_image()
    {
        Storage::fake('public');

        $user = User::factory()->create(['role' => 'cashier', 'password' => Hash::make('password')]);
        $this->actingAs($user);

        $menu = Menu::factory()->create(['section' => 'kitchen']);
        $image = UploadedFile::fake()->create('item.jpg', 50, 'image/jpeg');

        $this->post('/api/items', [
            'menu_id' => $menu->id,
            'name' => 'صنف مع صورة',
            'price' => 10,
            'image' => $image,
        ])->assertCreated();

        Storage::disk('public')->assertExists('items/'.$image->hashName());
    }
}
