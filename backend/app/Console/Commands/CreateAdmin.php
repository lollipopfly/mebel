<?php
namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdmin extends Command
{
    protected $signature = 'mebel:create-admin {email}';
    protected $description = 'Создать или обновить администратора Filament';

    public function handle(): int
    {
        $email = (string) $this->argument('email');
        $name = (string) $this->ask('Имя администратора', 'Администратор');
        $password = (string) $this->secret('Пароль');
        if (strlen($password) < 12) { $this->error('Пароль должен содержать не менее 12 символов.'); return self::FAILURE; }
        User::updateOrCreate(['email'=>$email], ['name'=>$name,'password'=>Hash::make($password),'is_admin'=>true]);
        $this->info('Администратор создан.');
        return self::SUCCESS;
    }
}
