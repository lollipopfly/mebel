<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;
class Lead extends Model {
    protected $guarded = [];
    protected function casts(): array { return ['attachments'=>'array','consent'=>'boolean','is_demo'=>'boolean']; }
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function ctaPlacementLabel(): ?string { return self::ctaPlacementLabelFor($this->cta_placement); }
    public static function ctaPlacementLabelFor(?string $value): ?string {
        if (blank($value)) return null;
        return match ($value) {
            'header' => 'Шапка сайта',
            'footer' => 'Футер',
            'mobile_menu' => 'Мобильное меню',
            'contact_page_phone' => 'Контакты: телефон',
            'contact_page_email' => 'Контакты: email',
            'project_detail' => 'Страница проекта',
            'project_card' => 'Карточка проекта в списке',
            'works_grid' => 'Список работ',
            'category_projects' => 'Проекты категории',
            'home_projects' => 'Проекты на главной',
            'info_hero' => 'Информационная страница: hero',
            'info_block' => 'Информационный блок',
            'category_details' => 'Детали категории',
            'project_detail_price' => 'Кнопка «Узнать цену по вашим размерам» на странице проекта',
            default => $value,
        };
    }
}
