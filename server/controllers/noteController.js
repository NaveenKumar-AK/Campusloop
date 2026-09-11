const Note = require('../models/modules/Note');
const NoteComment = require('../models/modules/NoteComment');

/**
 * @desc    Create a new study resource / note
 * @route   POST /api/notes
 * @access  Private
 */
const createNote = async (req, res, next) => {
  try {
    const {
      title,
      description,
      subject,
      courseCode,
      department,
      year,
      semester,
      unit,
      resourceType,
      fileUrl,
      fileType,
      fileSize,
      tags
    } = req.body;

    // Validate required fields
    if (!title || !subject || !department || !year || !resourceType || !fileUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, subject, department, year, resourceType, and fileUrl.'
      });
    }

    // Process tags array if passed as string
    let parsedTags = [];
    if (Array.isArray(tags)) {
      parsedTags = tags.map(t => t.trim().toLowerCase()).filter(Boolean);
    } else if (typeof tags === 'string' && tags.trim()) {
      parsedTags = tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    }

    // Create note with authenticated user ID
    const note = await Note.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      subject: subject.trim(),
      courseCode: courseCode ? courseCode.trim().toUpperCase() : '',
      department,
      year,
      semester: semester || 'All Semesters',
      unit: unit ? unit.trim() : 'All Units',
      resourceType,
      fileUrl: fileUrl.trim(),
      fileType: fileType ? fileType.trim().toUpperCase() : 'PDF',
      fileSize: fileSize ? fileSize.trim() : '',
      tags: parsedTags,
      uploadedBy: req.user._id,
      views: 0,
      downloads: 0,
      upvotes: [],
      downvotes: []
    });

    // Populate uploader details for response
    await note.populate('uploadedBy', 'name email department year role');

    return res.status(201).json({
      success: true,
      message: 'Study resource published successfully!',
      note
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all notes with search, filtering, and sorting
 * @route   GET /api/notes
 * @access  Private
 */
const getAllNotes = async (req, res, next) => {
  try {
    const {
      search,
      department,
      year,
      semester,
      subject,
      unit,
      resourceType,
      sort
    } = req.query;

    const query = {};

    // Text / Keyword Search across title, description, subject, courseCode, and tags
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { subject: searchRegex },
        { courseCode: searchRegex },
        { tags: searchRegex }
      ];
    }

    // Exact or filtered attributes
    if (department && department !== 'All' && department !== 'All Departments') {
      query.department = department;
    }

    if (year && year !== 'All' && year !== 'All Years') {
      query.year = year;
    }

    if (semester && semester !== 'All' && semester !== 'All Semesters') {
      query.semester = semester;
    }

    if (resourceType && resourceType !== 'All' && resourceType !== 'All Types') {
      query.resourceType = resourceType;
    }

    if (subject && subject.trim()) {
      query.subject = new RegExp(subject.trim(), 'i');
    }

    if (unit && unit !== 'All' && unit !== 'All Units') {
      query.unit = new RegExp(unit.trim(), 'i');
    }

    // Determine Sorting
    let sortOption = { createdAt: -1 }; // Default: Newest first

    if (sort === 'most-viewed' || sort === 'views') {
      sortOption = { views: -1, createdAt: -1 };
    } else if (sort === 'most-downloaded' || sort === 'downloads') {
      sortOption = { downloads: -1, createdAt: -1 };
    } else if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    }

    // Execute query
    let notes = await Note.find(query)
      .populate('uploadedBy', 'name email department year role')
      .sort(sortOption);

    // If sorting by highest voting score or trending, sort in memory using virtuals
    if (sort === 'score' || sort === 'highest-rated' || sort === 'trending') {
      notes = notes.sort((a, b) => {
        const scoreA = (a.upvotes ? a.upvotes.length : 0) - (a.downvotes ? a.downvotes.length : 0);
        const scoreB = (b.upvotes ? b.upvotes.length : 0) - (b.downvotes ? b.downvotes.length : 0);
        if (scoreB !== scoreA) {
          return scoreB - scoreA;
        }
        return b.createdAt - a.createdAt;
      });
    }

    // Add user vote indicator if user is authenticated
    const currentUserId = req.user ? req.user._id.toString() : null;
    const formattedNotes = notes.map((note) => {
      const noteObj = note.toJSON();
      if (currentUserId) {
        const hasUpvoted = note.upvotes && note.upvotes.some(id => id.toString() === currentUserId);
        const hasDownvoted = note.downvotes && note.downvotes.some(id => id.toString() === currentUserId);
        noteObj.userVote = hasUpvoted ? 'upvote' : hasDownvoted ? 'downvote' : null;
      } else {
        noteObj.userVote = null;
      }
      return noteObj;
    });

    return res.json({
      success: true,
      count: formattedNotes.length,
      notes: formattedNotes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single note details & increment view count
 * @route   GET /api/notes/:id
 * @access  Private
 */
const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('uploadedBy', 'name email department year role');

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found with the specified ID'
      });
    }

    const currentUserId = req.user ? req.user._id.toString() : null;
    const noteObj = note.toJSON();

    if (currentUserId) {
      const hasUpvoted = note.upvotes && note.upvotes.some(id => id.toString() === currentUserId);
      const hasDownvoted = note.downvotes && note.downvotes.some(id => id.toString() === currentUserId);
      noteObj.userVote = hasUpvoted ? 'upvote' : hasDownvoted ? 'downvote' : null;
    } else {
      noteObj.userVote = null;
    }

    return res.json({
      success: true,
      note: noteObj
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Track download count for a note
 * @route   POST /api/notes/:id/download
 * @access  Private
 */
const trackDownload = async (req, res, next) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    ).select('downloads fileUrl title');

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    return res.json({
      success: true,
      message: 'Download recorded successfully',
      downloads: note.downloads,
      fileUrl: note.fileUrl
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle upvote or downvote on a note
 * @route   PUT /api/notes/:id/vote
 * @access  Private
 */
const voteNote = async (req, res, next) => {
  try {
    const { type } = req.body;

    if (!type || (type !== 'upvote' && type !== 'downvote')) {
      return res.status(400).json({
        success: false,
        message: "Invalid vote type. Must be either 'upvote' or 'downvote'"
      });
    }

    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const userId = req.user._id.toString();
    const hasUpvoted = note.upvotes.some(id => id.toString() === userId);
    const hasDownvoted = note.downvotes.some(id => id.toString() === userId);

    let userVote = null;
    let actionMessage = '';

    if (type === 'upvote') {
      if (hasUpvoted) {
        // Toggle OFF upvote
        note.upvotes = note.upvotes.filter(id => id.toString() !== userId);
        userVote = null;
        actionMessage = 'Upvote removed';
      } else {
        // Remove downvote if present and add upvote
        note.downvotes = note.downvotes.filter(id => id.toString() !== userId);
        note.upvotes.push(req.user._id);
        userVote = 'upvote';
        actionMessage = 'Resource upvoted!';
      }
    } else if (type === 'downvote') {
      if (hasDownvoted) {
        // Toggle OFF downvote
        note.downvotes = note.downvotes.filter(id => id.toString() !== userId);
        userVote = null;
        actionMessage = 'Downvote removed';
      } else {
        // Remove upvote if present and add downvote
        note.upvotes = note.upvotes.filter(id => id.toString() !== userId);
        note.downvotes.push(req.user._id);
        userVote = 'downvote';
        actionMessage = 'Resource downvoted';
      }
    }

    await note.save();

    return res.json({
      success: true,
      message: actionMessage,
      upvoteCount: note.upvoteCount,
      downvoteCount: note.downvoteCount,
      score: note.score,
      userVote
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a study resource
 * @route   DELETE /api/notes/:id
 * @access  Private (Owner or Admin)
 */
const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Verify ownership or admin privileges
    const isOwner = note.uploadedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized: You can only delete resources that you uploaded'
      });
    }

    // Delete the note and associated discussion comments
    await Note.findByIdAndDelete(req.params.id);
    await NoteComment.deleteMany({ note: req.params.id });

    return res.json({
      success: true,
      message: 'Study resource and all associated discussion threads deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all discussion comments for a note
 * @route   GET /api/notes/:id/comments
 * @access  Private
 */
const getNoteComments = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const comments = await NoteComment.find({ note: req.params.id })
      .populate('user', 'name email department year role')
      .sort({ createdAt: 1 });

    const currentUserId = req.user ? req.user._id.toString() : null;

    const formattedComments = comments.map(comment => {
      const commentObj = comment.toJSON();
      commentObj.hasUpvoted = currentUserId
        ? comment.upvotes.some(id => id.toString() === currentUserId)
        : false;
      return commentObj;
    });

    return res.json({
      success: true,
      count: formattedComments.length,
      comments: formattedComments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a comment or reply to a note's discussion forum
 * @route   POST /api/notes/:id/comments
 * @access  Private
 */
const addNoteComment = async (req, res, next) => {
  try {
    const { content, parentComment } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide comment text'
      });
    }

    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // If it is a reply, validate that parent comment exists and belongs to the same note
    if (parentComment) {
      const parent = await NoteComment.findById(parentComment);
      if (!parent) {
        return res.status(404).json({
          success: false,
          message: 'The parent comment you are replying to does not exist'
        });
      }

      if (parent.note.toString() !== req.params.id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Invalid reply: Parent comment belongs to a different resource'
        });
      }
    }

    const comment = await NoteComment.create({
      note: req.params.id,
      user: req.user._id,
      content: content.trim(),
      parentComment: parentComment || null,
      upvotes: []
    });

    await comment.populate('user', 'name email department year role');

    const commentObj = comment.toJSON();
    commentObj.hasUpvoted = false;

    return res.status(201).json({
      success: true,
      message: parentComment ? 'Reply posted successfully!' : 'Comment posted to discussion!',
      comment: commentObj
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a discussion comment
 * @route   DELETE /api/notes/:id/comments/:commentId
 * @access  Private (Author or Admin)
 */
const deleteNoteComment = async (req, res, next) => {
  try {
    const comment = await NoteComment.findById(req.params.commentId);
    if (!comment || comment.note.toString() !== req.params.id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found for this resource'
      });
    }

    const isAuthor = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized: You can only delete your own comments'
      });
    }

    // Delete comment and any nested replies attached to it
    await NoteComment.findByIdAndDelete(req.params.commentId);
    await NoteComment.deleteMany({ parentComment: req.params.commentId });

    return res.json({
      success: true,
      message: 'Comment and its replies deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle upvote on a discussion comment
 * @route   PUT /api/notes/:id/comments/:commentId/vote
 * @access  Private
 */
const voteNoteComment = async (req, res, next) => {
  try {
    const comment = await NoteComment.findById(req.params.commentId);
    if (!comment || comment.note.toString() !== req.params.id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    const userId = req.user._id.toString();
    const hasUpvoted = comment.upvotes.some(id => id.toString() === userId);

    if (hasUpvoted) {
      comment.upvotes = comment.upvotes.filter(id => id.toString() !== userId);
    } else {
      comment.upvotes.push(req.user._id);
    }

    await comment.save();

    return res.json({
      success: true,
      message: hasUpvoted ? 'Comment upvote removed' : 'Comment upvoted as helpful!',
      upvoteCount: comment.upvotes.length,
      hasUpvoted: !hasUpvoted
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
