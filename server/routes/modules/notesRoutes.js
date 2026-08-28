const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/authMiddleware');
const {
  createNote,
  getAllNotes,
  getNoteById,
  trackDownload,
  voteNote,
  deleteNote,
  getNoteComments,
  addNoteComment,
  deleteNoteComment,
  voteNoteComment
} = require('../../controllers/noteController');

/**
 * Module 3: NoteShare + Discussion Forum API Namespace: /api/notes
 * Maintained by Developer 3
 */

// Foundation health / status endpoint
router.get('/status', protect, (req, res) => {
  res.json({
    success: true,
    module: 'NoteShare + Discussion Forum',
    developer: 'Developer 3',
    status: 'Operational',
    message: 'NoteShare module backend API is fully online and operational.',
    user: {
      id: req.user._id,
      name: req.user.name,
      credits: req.user.contributionCredits
    }
  });
});

// Resource CRUD & Discovery Endpoints
router.route('/')
  .get(protect, getAllNotes)
  .post(protect, createNote);

router.route('/:id')
  .get(protect, getNoteById)
  .delete(protect, deleteNote);

// Metrics & Interaction Endpoints
router.post('/:id/download', protect, trackDownload);
router.put('/:id/vote', protect, voteNote);

// Discussion Forum & Comments Endpoints
router.route('/:id/comments')
  .get(protect, getNoteComments)
  .post(protect, addNoteComment);

router.route('/:id/comments/:commentId')
  .delete(protect, deleteNoteComment);

router.put('/:id/comments/:commentId/vote', protect, voteNoteComment);

module.exports = router;
