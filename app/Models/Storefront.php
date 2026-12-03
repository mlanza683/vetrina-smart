<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Storefront extends Model
{
    protected $fillable = ['user_id', 'slug', 'draft', 'live'];

    protected function casts(): array
    {
        return ['draft' => 'array', 'live' => 'array'];
    }
}
