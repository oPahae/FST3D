// Lists public/ecran/*.{png,jpg,jpeg,webp,gif,avif} into public/ecran/index.json (browsers cannot list a directory).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'ecran');
fs.mkdirSync(dir, { recursive: true });
const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp|gif|avif)$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify(files, null, 1));
console.log(`[ecran] ${files.length} image(s) : ${files.join(', ') || '(aucune)'}`);
