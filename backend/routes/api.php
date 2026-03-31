<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\TableController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ActivityController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\PurchaseController;
use App\Http\Controllers\TotpController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

Route::get('/ping', fn () => ['status' => 'ok']);
Route::post('/orders/public', [OrderController::class, 'publicStore']);
Route::get('/orders/public/status', [OrderController::class, 'publicStatus']);
Route::post('/orders/public/rate', [OrderController::class, 'publicRate']);
Route::get('/menus/public', [MenuController::class, 'publicIndex']);
Route::get('/tables/public', [TableController::class, 'publicIndex']);
// Fallback for unauthenticated redirects so APIs return JSON 401 instead of RouteNotFound
Route::get('/login', fn () => response()->json(['message' => 'Unauthenticated'], 401))->name('login');

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::post('/auth/totp/enable', [TotpController::class, 'enable']);
    Route::post('/auth/totp/verify', [TotpController::class, 'verify']);
    Route::post('/auth/totp/disable', [TotpController::class, 'disable']);

    // Tables (cashier, owner)
    Route::middleware('role:cashier,owner')->group(function () {
        Route::get('/tables', [TableController::class, 'index']);
        Route::post('/tables', [TableController::class, 'store']);
        Route::patch('/tables/{table}', [TableController::class, 'update']);
        Route::delete('/tables/{table}', [TableController::class, 'destroy']);

        Route::get('/menus', [MenuController::class, 'index']);
        Route::post('/menus', [MenuController::class, 'store']);
        Route::patch('/menus/{menu}', [MenuController::class, 'update']);
        Route::delete('/menus/{menu}', [MenuController::class, 'destroy']);

        Route::post('/items', [ItemController::class, 'store']);
        Route::patch('/items/{item}', [ItemController::class, 'update']);
        Route::delete('/items/{item}', [ItemController::class, 'destroy']);

        Route::get('/employees', [EmployeeController::class, 'index']);
        Route::post('/employees', [EmployeeController::class, 'store']);
        Route::patch('/employees/{employee}', [EmployeeController::class, 'update']);
        Route::delete('/employees/{employee}', [EmployeeController::class, 'destroy']);

        Route::get('/purchases', [PurchaseController::class, 'index']);
        Route::post('/purchases', [PurchaseController::class, 'store']);
        Route::patch('/purchases/{purchase}', [PurchaseController::class, 'update']);
        Route::delete('/purchases/{purchase}', [PurchaseController::class, 'destroy']);
    });

    // Orders and activity
    Route::get('/orders', [OrderController::class, 'index'])->middleware('role:cashier,owner,kitchen,bar,service,shisha');
    // السماح للبار والمطبخ (وأيضاً الضيافة والأراكيل) بإنشاء طلبات داخلية
    Route::post('/orders', [OrderController::class, 'store'])->middleware('role:cashier,owner,kitchen,bar,service,shisha');
    Route::patch('/orders/{order}', [OrderController::class, 'update'])->middleware('role:cashier,owner,kitchen,bar');
    Route::delete('/orders/{order}', [OrderController::class, 'destroy'])->middleware('role:cashier,owner');

    Route::get('/activities', [ActivityController::class, 'index'])->middleware('role:cashier,owner');

    // Reports
    Route::get('/reports/orders/pdf', [ReportController::class, 'ordersPdf'])->middleware('role:cashier,owner');
    Route::get('/reports/orders/excel', [ReportController::class, 'ordersExcel'])->middleware('role:cashier,owner');
});
