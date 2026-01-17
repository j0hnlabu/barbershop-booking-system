<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\ServiceCategory;
use Illuminate\Http\Request;

class AdminServiceController extends Controller
{
    // --- SERVICES ---

    public function getServices()
    {
        // Get services with their category names
        return response()->json(Service::with('category')->get());
    }

    public function storeService(Request $request)
    {
        $validated = $request->validate([
            'service_name' => 'required|string|max:255',
            'service_description' => 'required|string|max:255',
            'service_price' => 'required|numeric',
            'service_duration' => 'required|integer',
            'category_id' => 'required|exists:service_categories,category_id',
        ]);

        $service = Service::create($validated);
        return response()->json(['message' => 'Service created', 'service' => $service]);
    }

    public function updateService(Request $request, $id)
    {
        $service = Service::findOrFail($id);

        $validated = $request->validate([
            'service_name' => 'required|string|max:255',
            'service_description' => 'required|string|max:255',
            'service_price' => 'required|numeric',
            'service_duration' => 'required|integer',
            'category_id' => 'required|exists:service_categories,category_id',
        ]);

        $service->update($validated);
        return response()->json(['message' => 'Service updated', 'service' => $service]);
    }

    public function deleteService($id)
    {
        Service::findOrFail($id)->delete();
        return response()->json(['message' => 'Service deleted']);
    }

    // --- CATEGORIES ---

    public function getCategories()
    {
        return response()->json(ServiceCategory::all());
    }

    public function storeCategory(Request $request)
    {
        $validated = $request->validate(['category_name' => 'required|string|max:255']);
        $cat = ServiceCategory::create($validated);
        return response()->json($cat);
    }

    public function updateCategory(Request $request, $id)
    {
        $cat = ServiceCategory::findOrFail($id);

        // Prevent editing "Uncategorized" (Hardcoded protection)
        if (strtolower($cat->category_name) === 'uncategorized') {
            return response()->json(['message' => 'Cannot edit default category'], 403);
        }

        $cat->update($request->validate(['category_name' => 'required|string|max:255']));
        return response()->json($cat);
    }

    public function deleteCategory($id)
    {
        $cat = ServiceCategory::findOrFail($id);

        if (strtolower($cat->category_name) === 'uncategorized') {
            return response()->json(['message' => 'Cannot delete default category'], 403);
        }

        // Logic: If deleting a category, move its services to "Uncategorized" or delete them?
        // For safety, let's just delete the category. Database foreign keys might restrict this 
        // if not configured to CASCADE. 
        try {
            $cat->delete();
            return response()->json(['message' => 'Category deleted']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Cannot delete category containing services'], 400);
        }
    }
}