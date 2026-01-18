import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const distDir = join(process.cwd(), 'dist');
mkdirSync(distDir, { recursive: true });
writeFileSync(join(distDir, '.assetsignore'), '_worker.js\n');
console.log('Created .assetsignore file');
