<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class TotpController extends Controller
{
    public function enable(Request $request)
    {
        $user = $request->user();
        $secret = $user->generateTotpSecret();

        return response()->json([
            'secret' => $secret,
            'otpauth' => $user->totpUri('Luchi'),
        ]);
    }

    public function verify(Request $request)
    {
        $data = $request->validate([
            'otp' => 'required|string',
        ]);

        $user = $request->user();
        $ok = $user->verifyTotp($data['otp']);
        return $ok
            ? response()->json(['message' => 'verified'])
            : response()->json(['message' => 'invalid'], 422);
    }

    public function disable(Request $request)
    {
        $user = $request->user();
        $user->disableTotp();
        return response()->json(['message' => 'disabled']);
    }
}
