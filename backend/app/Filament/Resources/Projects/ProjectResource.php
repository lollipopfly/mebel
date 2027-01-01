<?php

namespace App\Filament\Resources\Projects;

use App\Filament\Resources\Projects\Pages\CreateProject;
use App\Filament\Resources\Projects\Pages\EditProject;
use App\Filament\Resources\Projects\Pages\ListProjects;
use App\Filament\Resources\Projects\Schemas\ProjectForm;
use App\Filament\Resources\Projects\Tables\ProjectsTable;
use App\Models\Project;
use BackedEnum;
use Filament\Navigation\NavigationItem;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class ProjectResource extends Resource
{
    public static function getModelLabel(): string { return "Проект"; }
    public static function getPluralModelLabel(): string { return "Проекты"; }

    protected static ?string $model = Project::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    public static function getNavigationItems(): array
    {
        $route = static::getRouteBaseName().'.*';
        $url = static::getUrl('index');

        return [
            NavigationItem::make(static::getNavigationLabel())
                ->key(static::class)
                ->icon(static::getNavigationIcon())
                ->activeIcon(static::getActiveNavigationIcon())
                ->activeWhen(fn (): bool => request()->routeIs($route))
                ->childItems([
                    NavigationItem::make('Кухни')
                        ->url($url.'?tab=kitchen')
                        ->activeWhen(fn (): bool => request()->routeIs($route) && (request()->query('tab', 'kitchen') === 'kitchen')),
                    NavigationItem::make('Шкафы')
                        ->url($url.'?tab=wardrobe')
                        ->activeWhen(fn (): bool => request()->routeIs($route) && request()->query('tab') === 'wardrobe'),
                ]),
        ];
    }

    public static function form(Schema $schema): Schema
    {
        return ProjectForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return ProjectsTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListProjects::route('/'),
            'create' => CreateProject::route('/create'),
            'edit' => EditProject::route('/{record}/edit'),
        ];
    }
}
