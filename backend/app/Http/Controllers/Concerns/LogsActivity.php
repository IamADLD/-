<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Activity;
use Illuminate\Http\Request;

trait LogsActivity
{
    protected function logActivity(Request $request, string $action, string $entityType = null, $entityId = null, array $meta = []): void
    {
        $user = $request->user();
        Activity::create([
            'user_id' => $user?->id,
            'role' => $user?->role,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'meta' => $meta,
        ]);
    }
}
