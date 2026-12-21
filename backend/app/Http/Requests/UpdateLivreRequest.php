<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLivreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $presence = $this->isMethod('PATCH') ? 'sometimes|required' : 'required';

        return [
            'titre'     => $presence . '|string|max:255',
            'auteur'    => $presence . '|string|max:150',
            'prix'      => $presence . '|numeric|min:0',
            'quantite'  => $presence . '|integer|min:0',
            'image_url' => 'sometimes|nullable|url:http,https|max:500',
        ];
    }
}