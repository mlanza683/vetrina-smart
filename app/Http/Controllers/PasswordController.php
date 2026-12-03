<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PasswordController extends Controller
{
    public function send(Request $request)
    {
        $credentials = $request->validate(['email' => 'required|email|max:254']);
        Password::sendResetLink($credentials);

        return response()->noContent();
    }

    public function form(Request $request, string $token)
    {
        return response()->view('studio', ['state' => [
            'mode' => 'password-reset',
            'token' => $token,
            'email' => $request->string('email')->toString(),
        ]])->header('Referrer-Policy', 'no-referrer')->header('Cache-Control', 'no-store');
    }

    public function reset(Request $request)
    {
        $credentials = $request->validate([
            'token' => 'required|string|max:255',
            'email' => 'required|email|max:254',
            'password' => ['bail', 'required', 'string', 'min:10', 'confirmed', function ($attribute, $value, $fail) {
                if (strlen($value) > 72) {
                    $fail('La password è troppo lunga.');
                }
            }],
        ], [
            'password.min' => 'Usa almeno 10 caratteri.',
            'password.confirmed' => 'Le due password devono coincidere.',
        ]);

        $status = DB::transaction(function () use ($credentials) {
            // Serialize simultaneous resets for the same account before the broker checks the token.
            User::where('email', $credentials['email'])->lockForUpdate()->first();

            return Password::reset($credentials, function (User $user, string $password) {
                $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
                DB::table('sessions')->where('user_id', $user->getKey())->delete();
                event(new PasswordReset($user));
            });
        });

        if ($status !== Password::PasswordReset) {
            throw ValidationException::withMessages([
                'email' => 'Questo link è scaduto o non è valido. Richiedine uno nuovo.',
            ]);
        }

        return response()->noContent();
    }
}
