<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ServiceController extends Controller
{
    public function index()
    {
        // Join services with categories so we know it's "Haircut" or "Treatment"
        $services = DB::table('services')
            ->join('service_categories', 'services.category_id', '=', 'service_categories.category_id')
            ->select('services.*', 'service_categories.category_name')
            ->orderBy('service_categories.category_name')
            ->get();

        return response()->json($services);
    }
}