const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');
const router = express.Router();
router.use(protect);
router.post('/', async (req, res, next) => {
  try {
    const { itemId, message } = req.body;
    if (!itemId || !message?.trim()) return res.status(400).json({ message: 'Item ID and claim message are required.' });
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    if (String(item.ownerId) === String(req.user._id)) return res.status(400).json({ message: 'You cannot claim your own listing.' });
    if (item.status !== 'Open') return res.status(409).json({ message: 'This item is no longer open for claims.' });
    const existing = await Claim.findOne({ itemId, claimantId: req.user._id });
    if (existing) return res.status(409).json({ message: 'You have already submitted a claim for this item.' });
    const claim = await Claim.create({ itemId, claimantId: req.user._id, ownerId: item.ownerId, message: message.trim() });
    res.status(201).json({ claim });
  } catch(e) { next(e); }
});
router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { $or: [{ claimantId: req.user._id }, { ownerId: req.user._id }] };
    const claims = await Claim.find(filter).populate('itemId','name type status location').populate('claimantId','name email').populate('ownerId','name email').sort({ createdAt: -1 });
    res.json({ claims });
  } catch(e) { next(e); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Approved','Rejected'].includes(status)) return res.status(400).json({ message: 'Status must be Approved or Rejected.' });
    const claim = await Claim.findById(req.params.id); if (!claim) return res.status(404).json({ message: 'Claim not found.' });
    const item = await Item.findById(claim.itemId);
    const ownerOrAdmin = String(claim.ownerId) === String(req.user._id) || req.user.role === 'admin';
    if (!ownerOrAdmin) return res.status(403).json({ message: 'Only the listing owner or an admin can review this claim.' });
    if (claim.status !== 'Pending') return res.status(409).json({ message: 'This claim has already been reviewed.' });
    if (status === 'Approved') {
      if (!item || item.status !== 'Open') return res.status(409).json({ message: 'The item is no longer available.' });
      item.status = 'Claimed'; await item.save();
      await Claim.updateMany({ itemId: item._id, _id: { $ne: claim._id }, status: 'Pending' }, { status: 'Rejected' });
    }
    claim.status = status; await claim.save();
    res.json({ claim });
  } catch(e) { next(e); }
});
module.exports = router;
