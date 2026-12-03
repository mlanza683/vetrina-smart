<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        ResetPassword::toMailUsing(function ($user, string $token) {
            $url = rtrim(config('app.url'), '/').route('password.reset', ['token' => $token, 'email' => $user->getEmailForPasswordReset()], false);

            return (new MailMessage)
                ->subject('Reimposta la password di VetrinaSmart')
                ->greeting('Ciao!')
                ->line('Hai chiesto di scegliere una nuova password per il tuo account VetrinaSmart.')
                ->action('Scegli una nuova password', $url)
                ->line('Il link scade tra '.config('auth.passwords.users.expire').' minuti.')
                ->line('Se non hai richiesto il cambio, puoi ignorare questo messaggio.');
        });
    }
}
