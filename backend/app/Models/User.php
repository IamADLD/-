<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use OTphp\TOTP;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
        'is_active',
        'totp_secret',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'totp_secret',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    public function generateTotpSecret(): string
    {
        $secret = TOTP::create()->getSecret();
        $this->update(['totp_secret' => $secret]);
        return $secret;
    }

    public function totpUri(string $labelPrefix): string
    {
        if (! $this->totp_secret) {
            $this->generateTotpSecret();
        }
        $totp = TOTP::create($this->totp_secret);
        return $totp->getProvisioningUri($labelPrefix.':'.$this->email);
    }

    public function verifyTotp(string $code): bool
    {
        if (! $this->totp_secret) {
            return false;
        }
        $totp = TOTP::create($this->totp_secret);
        return $totp->verify($code);
    }

    public function disableTotp(): void
    {
        $this->update(['totp_secret' => null]);
    }
}
