<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        // اجعل التحقق غير حساس لحالة الأحرف لتفادي اختلاف تخزين الدور (Kitchen / kitchen ...)
        $allowed = array_map('strtolower', $roles);
        $role = $user ? strtolower($user->role) : null;

        if (! $user || ! in_array($role, $allowed, true)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return $next($request);
    }
}
