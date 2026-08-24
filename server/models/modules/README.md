# CampusLoop Module Schemas Guide

This directory is reserved for module-specific Mongoose schemas created by each module developer:

- **Developer 1 (Campus Assist)**: Create `AssistTask.js`, `AssistTransaction.js` here.
- **Developer 2 (Resource Sharing)**: Create `Resource.js`, `LendRequest.js` here.
- **Developer 3 (NoteShare + Discussion)**: Create `Note.js`, `Comment.js`, `DiscussionThread.js` here.

All module schemas should reference `User` (`type: mongoose.Schema.Types.ObjectId, ref: 'User'`) to maintain clean relationships across the unified MongoDB Atlas database.
