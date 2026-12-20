import { kirimUnduhan } from '../services/berkasService.js';
import * as materiService from '../services/materiService.js';
import * as pengumpulanService from '../services/pengumpulanService.js';

export async function unduhLampiranMateri(req, res, next) {
  try {
    const lampiran = await materiService.ambilLampiranMateriUntukUnduh(
      req.user,
      req.params.idLampiran,
    );
    await kirimUnduhan(res, lampiran.url, lampiran.nama_file);
  } catch (err) {
    next(err);
  }
}

export async function unduhLampiranPengumpulan(req, res, next) {
  try {
    const lampiran = await pengumpulanService.ambilLampiranPengumpulanUntukUnduh(
      req.user,
      req.params.idLampiran,
    );
    await kirimUnduhan(res, lampiran.url, lampiran.nama_file);
  } catch (err) {
    next(err);
  }
}
