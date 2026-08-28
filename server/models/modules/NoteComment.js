const mongoose = require('mongoose');

const noteCommentSchema = new mongoose.Schema(
  {
    note: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Note',
      required: [true, 'Comment must belong to a specific Note/Resource'],
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Comment must have an author']
    },
    content: {
      type: String,
      required: [true, 'Please provide comment text'],
      trim: true,
      maxlength: [2000, 'Comment cannot exceed 2000 characters']
    },
    /**
     * Parent Comment Reference
     * null => Top-level discussion comment
     * ObjectId => Direct reply to an existing comment
     */
    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NoteComment',
      default: null,
      index: true
    },
    /**
     * Upvotes on discussions / replies
     */
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    isPinned: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for comment upvote count
noteCommentSchema.virtual('upvoteCount').get(function () {
  return this.upvotes ? this.upvotes.length : 0;
});

// Virtual populate for nested replies
noteCommentSchema.virtual('replies', {
  ref: 'NoteComment',
  localField: '_id',
  foreignField: 'parentComment'
});

// Indexes for fast lookup of discussion threads for a note
noteCommentSchema.index({ note: 1, parentComment: 1, createdAt: 1 });
noteCommentSchema.index({ user: 1 });

const NoteComment = mongoose.model('NoteComment', noteCommentSchema);

module.exports = NoteComment;
