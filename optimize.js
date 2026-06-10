import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputDir = path.join(__dirname, 'imagenes');
const outputDir = path.join(__dirname, 'public');

if (!fs.existsSync(outputDir)){
    fs.mkdirSync(outputDir, { recursive: true });
}

const files = fs.readdirSync(inputDir);

files.forEach(file => {
    if (file.toLowerCase().endsWith('.jpg') || file.toLowerCase().endsWith('.jpeg')) {
        const inputPath = path.join(inputDir, file);
        const fileNameWithoutExt = path.parse(file).name;
        const outputPath = path.join(outputDir, `${fileNameWithoutExt}.webp`);

        sharp(inputPath)
            .resize(1200, 1200, {
                fit: 'inside',
                withoutEnlargement: true
            })
            .webp({ quality: 80 })
            .toFile(outputPath)
            .then(info => {
                console.log(`Optimized ${file} to WebP`);
            })
            .catch(err => {
                console.error(`Error optimizing ${file}:`, err);
            });
    }
});
