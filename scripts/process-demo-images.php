<?php
// Run after replacing demo JPEGs; generates responsive WebP derivatives.
$dir = dirname(__DIR__).'/frontend/public/images';
foreach (glob($dir.'/*.jpg') as $source) {
    foreach ([480, 800, 1200, 1600] as $width) {
        $image = new Imagick($source);
        if ($image->getImageWidth() > $width) $image->thumbnailImage($width, 0);
        $image->stripImage();
        $image->setImageFormat('webp');
        $image->setImageCompressionQuality(78);
        $image->writeImage(preg_replace('/\.jpg$/', '-'.$width.'.webp', $source));
        $image->clear();
    }
}
