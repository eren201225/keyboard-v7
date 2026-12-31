import fs from 'fs';
import path from 'path';
import { generateAndroidProjectFiles } from '../src/data/androidProjectFiles';
import { DEFAULT_CONFIG } from '../src/data/presets';

const outDir = path.resolve(process.cwd(), 'android-project');
const iconSourcePath = path.resolve(
  process.cwd(),
  'src/assets/images/mk_glowing_icon_1797747797422.jpg',
);
const iconTargetRelPath = 'app/src/main/res/drawable-nodpi/mk_app_icon.jpg';

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const files = generateAndroidProjectFiles(DEFAULT_CONFIG);
let writtenCount = 0;

for (const [relativePath, content] of Object.entries(files)) {
  if (relativePath.startsWith('.github/')) {
    continue;
  }

  const targetPath = path.join(outDir, relativePath);
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, content, 'utf8');
  writtenCount += 1;
}

if (fs.existsSync(iconSourcePath)) {
  const iconTargetPath = path.join(outDir, iconTargetRelPath);
  fs.mkdirSync(path.dirname(iconTargetPath), { recursive: true });
  fs.copyFileSync(iconSourcePath, iconTargetPath);
  writtenCount += 1;
}

console.log(`Generated ${writtenCount} Android project files in ${outDir}`);
