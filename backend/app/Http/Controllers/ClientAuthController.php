<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Client;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ClientAuthController extends Controller
{
    public function login(Request $request)
    {
        // Validate the input
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // Find the client by email
        $client = Client::where('client_email', $request->email)->first();


        if (!$client || !Hash::check($request->password, $client->password)) {
            return response()->json([
                'message' => 'Invalid credentials'
            ], 401);
        }

        // This token is what the React app will send in future requests
        $token = $client->createToken('client-token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'user' => $client,
            'token' => $token
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    // Add this inside the class, below the login function
    public function register(Request $request)
    {
        // 1. Validate the input
        // This replaces your manual "if empty" checks and "SELECT ... WHERE" checks
        try {
            $validated = $request->validate([
                'full_name' => 'required|string|max:255',
                'username' => 'required|string|max:50|unique:clients,username',
                'email' => 'required|email|max:50|unique:clients,client_email',
                'phone_number' => 'required|string|max:30',
                'password' => 'required|string|min:6|confirmed', // 'confirmed' checks if password_confirmation matches
            ]);
        } catch (ValidationException $e) {
            return response()->json(['errors' => $e->errors()], 422);
        }

        // 2. Create the Client
        // Laravel handles the SQL INSERT automatically
        $client = Client::create([
            'full_name' => $validated['full_name'],
            'username' => $validated['username'],
            'client_email' => $validated['email'],
            'phone_number' => $validated['phone_number'],
            'password' => Hash::make($validated['password']), // Secure hashing
            'is_active' => 1, // Default to active
        ]);

        // 3. Auto-login (Optional: Create token immediately)
        $token = $client->createToken('client-token')->plainTextToken;

        return response()->json([
            'message' => 'Registration successful',
            'user' => $client,
            'token' => $token
        ], 201);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        // 1. Validate
        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'phone_number' => 'required|string|max:20',
            // Ensure email is unique, but ignore the current user's own email
            'client_email' => 'required|email|unique:clients,client_email,' . $user->client_id . ',client_id',
            'password' => 'nullable|min:6|confirmed', // Optional password change
        ]);

        // 2. Prepare Update Data
        $data = [
            'full_name' => $validated['full_name'],
            'phone_number' => $validated['phone_number'],
            'client_email' => $validated['client_email'],
        ];

        // 3. Only update password if provided
        if (!empty($validated['password'])) {
            $data['password'] = Hash::make($validated['password']);
        }

        // 4. Update Database
        $user->update($data);

        return response()->json([
            'message' => 'Profile updated successfully',
            'user' => $user
        ]);
    }
}