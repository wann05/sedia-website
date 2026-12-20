import fs from 'node:fs/promises';
import path from 'node:path';
import db from '../config/db.js';
import { resolveAmanDiUploadDir } from '../services/berkasService.js';

async function main() {
  const [lampiranMateri] = await db.query('SELECT nama_file, url FROM lampiran_materi');
  const [lampiranPengumpulan] = await db.query('SELECT nama_file, url FROM lampiran_pengumpulan');
  const semua = [...lampiranMateri, ...lampiranPengumpulan];

  let dibuat = 0;
  let dilewati = 0;
  let gagal = 0;

  for (const item of semua) {
    const target = resolveAmanDiUploadDir(item.url);
    if (!target) {
      gagal += 1;
      console.warn('Lewati jalur tidak valid:', item.url);
      continue;
    }

    try {
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, `Berkas contoh SEDIA: ${item.nama_file}\n`, { flag: 'wx' });
      dibuat += 1;
    } catch (err) {
      if (err.code === 'EEXIST') {
        dilewati += 1;
      } else {
        gagal += 1;
        console.error('Gagal membuat berkas:', item.url, err.message);
      }
    }
  }

  console.log(`Selesai. Dibuat: ${dibuat}, dilewati (sudah ada): ${dilewati}, gagal: ${gagal}.`);
  await db.end();
}

main().catch(async (err) => {
  console.error('Skrip gagal:', err.message);
  await db.end().catch(() => {});
  process.exit(1);
});
