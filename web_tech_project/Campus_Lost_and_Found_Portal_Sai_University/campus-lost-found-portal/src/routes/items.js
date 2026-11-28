const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();
const uploadDir = path.join(__dirname, '../../public/uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({ destination: uploadDir, filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`) });
const upload = multer({ storage, limits: { fileSize: 3 * 1024 * 1024 }, fileFilter: (req, file, cb) => cb(null, ['image/jpeg','image/png','image/webp'].includes(file.mimetype)) });
const allowed = ['Electronics','Bags','Documents','Clothing','Accessories','Books','Keys','Other'];
router.get('/', async (req, res, next) => {
  try {
    const { q, category, location, type, sort = 'date', page = 1, limit = 12 } = req.query;
    const filter = {};
    if (q?.trim()) filter.$or = [{ name: { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }, { description: { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }];
    if (category && allowed.includes(category)) filter.category = category;
    if (location?.trim()) filter.location = { $regex: location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    if (['lost','found'].includes(type)) filter.type = type;
    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 12));
    const sortSpec = sort === 'name' ? { name: 1 } : sort === 'oldest' ? { dateReported: 1 } : { dateReported: -1 };
    const [items, totalCount] = await Promise.all([Item.find(filter).populate('ownerId','name').sort(sortSpec).skip((pageNum-1)*limitNum).limit(limitNum), Item.countDocuments(filter)]);
    res.json({ items, totalCount, page: pageNum, pages: Math.ceil(totalCount/limitNum) });
  } catch (e) { next(e); }
});
router.get('/mine', protect, async (req, res, next) => { try { res.json({ items: await Item.find({ ownerId: req.user._id }).sort({ createdAt: -1 }) }); } catch(e) { next(e); } });
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    const { name, category, description, location, dateReported, type } = req.body;
    if (!name?.trim() || !allowed.includes(category) || !description?.trim() || !location?.trim() || !dateReported || !['lost','found'].includes(type)) return res.status(400).json({ message: 'Complete all required item fields with a valid category and listing type.' });
    const date = new Date(dateReported);
    if (Number.isNaN(date.getTime())) return res.status(400).json({ message: 'Enter a valid reported date.' });
    const duplicateMatches = await Item.find({ ownerId: { $ne: req.user._id }, category, status: 'Open', name: { $regex: name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }).select('name type location dateReported').limit(3);
    const item = await Item.create({ ownerId: req.user._id, name, category, description, location, dateReported: date, type, imageURL: req.file ? `/uploads/${req.file.filename}` : '' });
    res.status(201).json({ item, duplicateMatches });
  } catch(e) { next(e); }
});
router.get('/:id', async (req, res, next) => { try { const item = await Item.findById(req.params.id).populate('ownerId','name'); if (!item) return res.status(404).json({ message: 'Item not found.' }); res.json({ item }); } catch(e) { next(e); } });
router.put('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Item not found.' });
    if (String(item.ownerId) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'You can only update your own listing.' });
    const fields = ['name','category','description','location','dateReported','status'];
    for (const key of fields) if (req.body[key] !== undefined) item[key] = req.body[key];
    await item.save(); res.json({ item });
  } catch(e) { next(e); }
});
router.delete('/:id', protect, async (req, res, next) => {
  try { const item = await Item.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Item not found.' }); if (String(item.ownerId) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'You can only delete your own listing.' }); await Claim.deleteMany({ itemId: item._id }); await item.deleteOne(); res.json({ message: 'Listing deleted.' }); } catch(e) { next(e); }
});
module.exports = router;
