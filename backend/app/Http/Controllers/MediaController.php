<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function show(Request $request, string $path)
    {
        abort_if(str_contains($path, '..') || str_starts_with($path, '/'), 404);
        $disk = Storage::disk('public');
        abort_unless($disk->exists($path), 404);
        $mime = $disk->mimeType($path);
        abort_unless(in_array($mime, ['image/jpeg','image/png','image/webp'], true), 404);
        $width = (int) $request->query('w', 1200);
        abort_unless(in_array($width, [480, 800, 1200, 1600], true), 400);
        $cachePath = 'media-cache/'.sha1($path.'-'.$disk->lastModified($path).'-'.$width).'.webp';
        if (!Storage::disk('local')->exists($cachePath)) {
            $image = new \Imagick();
            $image->readImageBlob($disk->get($path));
            $image->setImageOrientation(\Imagick::ORIENTATION_TOPLEFT);
            if ($image->getImageWidth() > $width) $image->thumbnailImage($width, 0);
            $image->stripImage();
            $image->setImageFormat('webp');
            $image->setImageCompressionQuality(78);
            Storage::disk('local')->put($cachePath, $image->getImagesBlob());
            $image->clear();
        }
        return response(Storage::disk('local')->get($cachePath), 200, ['Content-Type'=>'image/webp','Cache-Control'=>'public, max-age=86400, immutable']);
    }
}
