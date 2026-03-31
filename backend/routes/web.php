<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Single-page shell; frontend routes handled by React Router.
|
*/

Route::view('/{any?}', 'app')->where('any', '.*');
