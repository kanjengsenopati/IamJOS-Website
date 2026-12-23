<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DemoRequest extends Model
{
    protected $fillable = [
        'name',
        'institution',
        'role',
        'email',
        'notes',
        'status',
        'admin_notes',
    ];
}
