<?php

namespace App\Http\Controllers;

use App\Models\Storefront;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class StudioController extends Controller
{
    public function editor(Request $request)
    {
        if (! $request->user()) {
            return $this->presentation();
        }

        $store = Storefront::where('user_id', $request->user()->id)->first();

        return view('studio', ['state' => [
            'mode' => 'editor',
            'signedIn' => Auth::check(),
            'store' => $store?->draft,
            'liveUrl' => $store?->live ? route('storefront', $store->slug) : null,
        ]]);
    }

    public function presentation()
    {
        return view('studio', ['state' => ['mode' => 'presentation', 'signedIn' => Auth::check()]]);
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:254|unique:users',
            'password' => 'required|string|min:10|max:72',
        ]);

        try {
            $user = User::create($data);
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['email' => 'Questa email è già in uso.']);
        }

        Auth::login($user);
        $request->session()->regenerate();

        return response()->noContent();
    }

    public function login(Request $request)
    {
        $data = $request->validate(['email' => 'required|email|max:254', 'password' => 'required|string|max:72']);

        if (! Auth::attempt($data)) {
            throw ValidationException::withMessages(['email' => 'Email o password non valide.']);
        }

        $request->session()->regenerate();

        return response()->noContent();
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    public function save(Request $request)
    {
        $userId = $request->user()->id;
        $template = $request->input('store.template', 'general');
        $showList = $template === 'general' || $request->boolean('store.showPaths', true);
        $requiredServiceFields = $template !== 'trainer' && $showList;
        $optional = $requiredServiceFields ? 'required' : 'nullable';

        $data = $request->validate([
            'publish' => 'required|boolean',
            'store' => 'required|array:name,slug,tagline,whatsapp,theme,services,address,hours,website,logo,cover,template,bioTitle,bio,eventSchedule,pathsTitle,showPaths,showConsultation,consultationLabel,consultationUrl',
            'store.name' => 'required|string|max:100',
            'store.slug' => ['required', 'string', 'max:70', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('storefronts', 'slug')->ignore($userId, 'user_id')],
            'store.tagline' => 'nullable|string|max:250',
            'store.whatsapp' => ['nullable', 'regex:/^\+[1-9][0-9]{7,14}$/'],
            'store.theme' => 'required|in:rose,sage,clay,ocean,lilac,charcoal,forest,midnight,champagne,honey,olive',
            'store.address' => 'nullable|string|max:180',
            'store.hours' => 'nullable|string|max:160',
            'store.website' => 'nullable|string|max:250|url:http,https',
            'store.logo' => ['bail', 'nullable', 'string', 'max:460000', $this->rasterImage(360)],
            'store.cover' => ['bail', 'nullable', 'string', 'max:460000', $this->rasterImage(1280)],
            'store.template' => 'sometimes|in:general,trainer,salon,workshop',
            'store.bioTitle' => 'nullable|string|max:70',
            'store.bio' => 'nullable|string|max:1200',
            'store.eventSchedule' => 'nullable|string|max:120',
            'store.pathsTitle' => 'nullable|string|max:70',
            'store.showPaths' => 'sometimes|boolean',
            'store.showConsultation' => 'sometimes|boolean',
            'store.consultationLabel' => 'nullable|string|max:70',
            'store.consultationUrl' => 'nullable|string|max:250|url:http,https',
            'store.services' => Rule::when($request->boolean('publish') && $requiredServiceFields, 'required|array|list|min:1|max:50', 'present|array|list|max:50'),
            'store.services.*' => 'required|array:name,category,minutes,price,description,image',
            'store.services.*.name' => 'required|string|max:100',
            'store.services.*.category' => $optional.'|string|max:60',
            'store.services.*.minutes' => $optional.'|integer|min:1|max:720',
            'store.services.*.image' => ['bail', 'nullable', 'string', 'max:110000', $this->rasterImage(640)],
            'store.services.*.description' => 'nullable|string|max:350',
            'store.services.*.price' => $optional.'|string|regex:/^\d{1,5}(?:\.\d{1,2})?$/',
        ]);

        $draft = $data['store'];
        foreach (['showPaths', 'showConsultation'] as $setting) {
            if (array_key_exists($setting, $draft)) {
                $draft[$setting] = (bool) $draft[$setting];
            }
        }
        $now = now();
        $record = [
            'user_id' => $userId,
            'slug' => $draft['slug'],
            'draft' => json_encode($draft, JSON_THROW_ON_ERROR),
            'created_at' => $now,
            'updated_at' => $now,
        ];
        $columns = ['draft', 'updated_at'];
        if ($data['publish']) {
            $record['live'] = $record['draft'];
            $columns = [...$columns, 'slug', 'live'];
        }

        try {
            // MySQL upsert matches any unique index. Lock the owner row and
            // update only their record, so a slug conflict cannot change another vetrina.
            $store = DB::transaction(function () use ($userId, $record, $columns) {
                User::whereKey($userId)->lockForUpdate()->firstOrFail();
                $current = Storefront::where('user_id', $userId)->first();

                if ($current) {
                    Storefront::whereKey($current->id)->update(array_intersect_key($record, array_flip($columns)));
                    return $current->refresh();
                }

                $id = Storefront::query()->insertGetId($record);
                return Storefront::findOrFail($id);
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['store.slug' => 'Questo indirizzo è già in uso.']);
        }

        return response()->json(['liveUrl' => $store->live ? route('storefront', $store->slug) : null]);
    }

    private function rasterImage(int $maxSide): \Closure
    {
        return function ($attribute, string $value, $fail) use ($maxSide) {
            if (! preg_match('~^data:(image/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$~D', $value, $parts)) {
                $fail('Carica un’immagine JPG, PNG o WebP valida.');
                return;
            }

            $bytes = base64_decode($parts[2], true);
            $image = $bytes === false ? false : @getimagesizefromstring($bytes);
            if (! $image || $image['mime'] !== $parts[1] || max($image[0], $image[1]) > $maxSide) {
                $fail('L’immagine non è valida o supera le dimensioni consentite.');
            }
        };
    }

    public function show(string $slug)
    {
        $store = Storefront::where('slug', $slug)->whereNotNull('live')->firstOrFail();

        return view('studio', ['state' => ['mode' => 'public', 'store' => $store->live]]);
    }
}
