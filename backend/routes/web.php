<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'Laravel Backend is Running Successfully!'
    ]);
});

Route::get('/student', function () {
    return 'Student Page';
});
