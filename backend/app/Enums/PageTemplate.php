<?php

namespace App\Enums;

enum PageTemplate: string
{
    case Home = 'home';
    case About = 'about';
    case Contacts = 'contacts';
    case Category = 'category';
    case Info = 'info';
    case Plain = 'plain';

    public function label(): string
    {
        return $this->value;
    }

    public static function options(): array
    {
        return collect(self::cases())
            ->mapWithKeys(fn (self $template) => [$template->value => $template->label()])
            ->all();
    }
}
