<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use Illuminate\Http\Request;

class ActivityController extends Controller
{
    public function index(Request $request)
    {
        $query = Activity::query()->latest();

        // Non-owner users يُحصرون في دورهم
        $currentUser = $request->user();
        if ($currentUser && $currentUser->role !== 'owner') {
            $query->where('role', $currentUser->role);
        }

        if ($role = $request->query('role')) {
            $query->where('role', $role);
        }
        if ($entity = $request->query('entity_type')) {
            $query->where('entity_type', $entity);
        }
        if ($action = $request->query('action')) {
            $query->where('action', $action);
        }
        if ($request->filled('from')) {
            $query->whereDate('created_at', '>=', $request->query('from'));
        }
        if ($request->filled('to')) {
            $query->whereDate('created_at', '<=', $request->query('to'));
        }

        return $query->paginate(50);
    }
}
