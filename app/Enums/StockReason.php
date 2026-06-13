<?php

namespace App\Enums;

enum StockReason: string
{
    case Purchase = 'purchase';
    case Sale = 'sale';
    case Adjustment = 'adjustment';
    case Return = 'return';

    /**
     * Human readable label.
     */
    public function label(): string
    {
        return match ($this) {
            self::Purchase => 'Purchase',
            self::Sale => 'Sale',
            self::Adjustment => 'Adjustment',
            self::Return => 'Return',
        };
    }

    /**
     * All enum values, e.g. for validation rules.
     *
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}