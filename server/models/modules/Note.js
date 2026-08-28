const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please enter a title for the study resource'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: ''
    },
    subject: {
      type: String,
      required: [true, 'Please specify the subject or course name'],
      trim: true,
      maxlength: [100, 'Subject name cannot exceed 100 characters']
    },
    courseCode: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Course code cannot exceed 20 characters'],
      default: ''
    },
    department: {
      type: String,
      required: [true, 'Please select the academic department'],
      enum: [
        'Computer Science & Engineering',
        'Electrical & Electronics Engineering',
        'Mechanical Engineering',
        'Civil Engineering',
        'Information Technology',
        'Business & Economics',
        'Basic Sciences',
        'Humanities & Social Sciences',
        'Other'
      ],
      default: 'Computer Science & Engineering'
    },
    year: {
      type: String,
      required: [true, 'Please select the applicable year of study'],
      enum: [
        '1st Year',
        '2nd Year',
        '3rd Year',
        '4th Year',
        'Postgraduate',
        'Faculty/Staff',
        'All Years'
      ],
      default: '1st Year'
    },
    semester: {
      type: String,
      enum: [
        'Semester 1',
        'Semester 2',
        'Semester 3',
        'Semester 4',
        'Semester 5',
        'Semester 6',
        'Semester 7',
        'Semester 8',
        'All Semesters'
      ],
      default: 'All Semesters'
    },
    unit: {
      type: String,
      trim: true,
      maxlength: [50, 'Unit/Module cannot exceed 50 characters'],
      default: 'All Units'
    },
    resourceType: {
      type: String,
      required: [true, 'Please select the type of academic resource'],
      enum: [
        'Lecture Notes',
        'Previous Year Question Paper',
        'Study Material',
        'Lab Manual',
        'Syllabus',
        'Handwritten Notes',
        'Assignment Solutions',
        'Reference Book',
        'Other'
      ],
      default: 'Lecture Notes'
    },
    fileUrl: {
      type: String,
      required: [true, 'Please provide the file URL or resource link'],
      trim: true
    },
    fileType: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'PDF'
    },
    fileSize: {
      type: String,
      trim: true,
      default: ''
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Resource must be associated with an uploader']
    },
    views: {
      type: Number,
      default: 0,
      min: [0, 'Views cannot be negative']
    },
    downloads: {
      type: Number,
      default: 0,
      min: [0, 'Downloads cannot be negative']
    },
    /**
     * User Voting System
     * Stores ObjectIds of users who upvoted / downvoted.
     * Prevents duplicate votes and allows tracking/toggling individual user votes.
     */
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    downvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true
      }
    ]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for total upvote count
noteSchema.virtual('upvoteCount').get(function () {
  return this.upvotes ? this.upvotes.length : 0;
});

// Virtual for total downvote count
noteSchema.virtual('downvoteCount').get(function () {
  return this.downvotes ? this.downvotes.length : 0;
});

// Virtual for net score (upvotes - downvotes)
noteSchema.virtual('score').get(function () {
  const up = this.upvotes ? this.upvotes.length : 0;
  const down = this.downvotes ? this.downvotes.length : 0;
  return up - down;
});

// Compound and search indexes for filtering and querying
noteSchema.index({ title: 'text', description: 'text', subject: 'text', tags: 'text' });
noteSchema.index({ department: 1, year: 1, resourceType: 1 });
noteSchema.index({ uploadedBy: 1 });
noteSchema.index({ createdAt: -1 });

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;
