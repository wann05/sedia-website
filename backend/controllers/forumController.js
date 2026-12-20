import * as forumService from '../services/forumService.js';

export async function daftarPesan(req, res, next) {
  try {
    const data = await forumService.getPesanForum(req.user, req.params.idKelas);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function kirimPesan(req, res, next) {
  try {
    const pesan = await forumService.kirimPesanForum(req.user, req.params.idKelas, req.body);
    const io = req.app.get('io');
    if (io) {
      io.to(`kelas:${pesan.id_kelas}`).emit('forum:pesan', pesan);
    }
    res.status(201).json(pesan);
  } catch (err) {
    next(err);
  }
}
