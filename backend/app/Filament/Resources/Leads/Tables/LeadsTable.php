<?php

namespace App\Filament\Resources\Leads\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class LeadsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultPaginationPageOption(50)
            ->columns([
                TextColumn::make('request_id')
                    ->searchable(),
                TextColumn::make('name')
                    ->searchable(),
                TextColumn::make('email')
                    ->searchable(),
                TextColumn::make('contact')
                    ->searchable(),
                TextColumn::make('contact_method')
                    ->searchable(),
                TextColumn::make('kind')
                    ->searchable(),
                TextColumn::make('form_intent')
                    ->searchable(),
                TextColumn::make('cta_placement')
                    ->label('Источник CTA')
                    ->formatStateUsing(fn (?string $state): ?string => \App\Models\Lead::ctaPlacementLabelFor($state))
                    ->searchable(),
                TextColumn::make('source_path')
                    ->searchable(),
                TextColumn::make('project.title')
                    ->label('Проект')
                    ->searchable()
                    ->placeholder('Не указан'),
                TextColumn::make('status')
                    ->searchable(),
                TextColumn::make('notification_status')
                    ->searchable(),
                TextColumn::make('telegram_status')
                    ->searchable(),
                IconColumn::make('consent')
                    ->boolean(),
                TextColumn::make('consent_version')
                    ->searchable(),
                IconColumn::make('is_demo')
                    ->boolean(),
                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                //
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
