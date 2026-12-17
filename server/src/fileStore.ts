// Keeps the plant state in a file, replaced atomically so a crash cannot leave half a file behind.
import fs from 'node:fs';
import path from 'node:path';
import type { PlantStore } from '../../shared/plant';

export const fileStore = (file: string): PlantStore => ({
  load: () => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null),
  save: (text) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, file);
  },
});
