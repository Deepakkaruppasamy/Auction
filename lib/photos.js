// Images uploaded into a room: player photos and team logos. They are kept in the room (as small JPEG/PNG/WebP data)
// and served from /photos/<id>.<ext>, so player and team details stay small. An image nobody uses any more is dropped.
const { fail, token } = require('./util');

const PHOTO_RX = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const PATH_RX = /^\/photos\/([a-f0-9]{16})\.(jpg|png|webp)$/;
const MAX_PHOTO = 48000; // characters of base64, about 35 KB of image
const MAX_PHOTOS = 80;

const idOf = (url) => (PATH_RX.exec(url || '') || [])[1];
// Store an image and return its path.
function store(room, data) {
  const m = PHOTO_RX.exec(String(data || ''));
  if (!m || data.length > MAX_PHOTO) fail('Use a JPG, PNG or WebP image (it is resized before upload).');
  room.photos = room.photos || {};
  prune(room);
  if (Object.keys(room.photos).length >= MAX_PHOTOS) fail(`This room already has ${MAX_PHOTOS} uploaded images.`);
  const id = token().slice(0, 16);
  room.photos[id] = data;
  return `/photos/${id}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
}
function prune(room) {
  if (!room.photos) return;
  const used = new Set([...room.players.map((p) => idOf(p.photo)), ...room.teams.map((t) => idOf(t.logo))].filter(Boolean));
  for (const id of Object.keys(room.photos)) if (!used.has(id)) delete room.photos[id];
}
// Images from a backup file, keeping only well-formed ones.
function clean(photos) {
  const out = {};
  for (const [id, d] of Object.entries(photos && typeof photos === 'object' ? photos : {}).slice(0, MAX_PHOTOS)) {
    if (/^[a-f0-9]{16}$/.test(id) && typeof d === 'string' && d.length <= MAX_PHOTO && PHOTO_RX.test(d)) out[id] = d;
  }
  return out;
}

module.exports = { store, prune, clean, PATH_RX };
