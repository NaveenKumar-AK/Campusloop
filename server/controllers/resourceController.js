const ResourceItem = require('../models/modules/ResourceItem');
const User = require('../models/User');

const formatItem = (item) => ({
  id: item._id,
  title: item.title,
  category: item.category,
  description: item.description,
  creditCost: item.creditCost,
  status: item.status,
  owner: { id: item.owner._id, name: item.owner.name },
  borrower: item.borrower ? { id: item.borrower._id, name: item.borrower.name } : null,
  createdAt: item.createdAt
});

const listResources = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
    if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
    const items = await ResourceItem.find(filter).populate('owner', 'name').populate('borrower', 'name').sort({ createdAt: -1 });
    res.json({ success: true, items: items.map(formatItem) });
  } catch (error) { next(error); }
};

const createResource = async (req, res, next) => {
  try {
    const { title, category, description, creditCost } = req.body;
    if (!title || !category || !description || !creditCost) {
      return res.status(400).json({ success: false, message: 'Title, category, description, and credit cost are required.' });
    }
    const item = await ResourceItem.create({ title, category, description, creditCost, owner: req.user._id });
    await item.populate('owner', 'name');
    res.status(201).json({ success: true, item: formatItem(item) });
  } catch (error) { next(error); }
};

const borrowResource = async (req, res, next) => {
  try {
    const item = await ResourceItem.findById(req.params.id);
    const borrower = await User.findById(req.user._id);
    if (!item) return res.status(404).json({ success: false, message: 'Resource not found.' });
    if (String(item.owner) === String(req.user._id)) return res.status(400).json({ success: false, message: 'You cannot borrow your own resource.' });
    if (item.status !== 'available') return res.status(409).json({ success: false, message: 'This resource is already borrowed.' });
    if (borrower.contributionCredits < item.creditCost) return res.status(400).json({ success: false, message: 'You do not have enough credits for this resource.' });
    borrower.contributionCredits -= item.creditCost;
    await borrower.save();
    await User.findByIdAndUpdate(item.owner, { $inc: { contributionCredits: item.creditCost } });
    item.borrower = borrower._id;
    item.status = 'borrowed';
    await item.save();
    await item.populate(['owner', 'borrower']);
    res.json({ success: true, message: `Borrowed for ${item.creditCost} credits.`, item: formatItem(item), contributionCredits: borrower.contributionCredits });
  } catch (error) { next(error); }
};

const returnResource = async (req, res, next) => {
  try {
    const item = await ResourceItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Resource not found.' });
    if (item.status !== 'borrowed' || String(item.borrower) !== String(req.user._id)) return res.status(403).json({ success: false, message: 'Only the current borrower can return this resource.' });
    item.borrower = null;
    item.status = 'available';
    await item.save();
    await item.populate('owner', 'name');
    res.json({ success: true, message: 'Resource returned and available again.', item: formatItem(item) });
  } catch (error) { next(error); }
};

module.exports = { listResources, createResource, borrowResource, returnResource };