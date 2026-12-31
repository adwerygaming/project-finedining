<?php

namespace App\Support;

use Illuminate\Support\Facades\Log;
use Picqer\Barcode\Renderers\SvgRenderer;
use Picqer\Barcode\Types\TypeCode128;

class Code128Barcode
{
    /**
     * Render a scannable Code 128 inline SVG barcode via picqer/php-barcode-generator.
     */
    public static function renderSvg(string $value, float $widthFactor = 2.0, float $height = 72.0): string
    {
        $clean = trim($value);
        if ($clean === '') {
            return '';
        }

        try {
            $barcode = (new TypeCode128())->getBarcode($clean);
            $renderer = (new SvgRenderer())
                ->setForegroundColor([0, 0, 0])
                ->setBackgroundColor([255, 255, 255])
                ->setSvgType(SvgRenderer::TYPE_SVG_INLINE);

            return $renderer->render($barcode, $barcode->getWidth() * $widthFactor, $height);
        } catch (\Throwable $e) {
            Log::error('Failed to render Code 128 barcode SVG.', [
                'value' => $clean,
                'error' => $e->getMessage(),
            ]);

            return '';
        }
    }
}
