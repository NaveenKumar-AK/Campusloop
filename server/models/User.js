const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter your full name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Please enter your campus email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/,
        'Please enter a valid email address'
      ]
    },
    password: {
      type: String,
      required: [true, 'Please enter a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false
    },
    department: {
      type: String,
      required: [true, 'Please select your academic department'],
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
      required: [true, 'Please select your current year of study'],
      enum: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'Faculty/Staff'],
      default: '1st Year'
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student'
    },
    /**
     * Contribution Credit System (Common Foundation)
     * Default starting credits for new students = 100
     * Used by Campus Assist and Resource Sharing modules.
     */
    contributionCredits: {
      type: Number,
      default: 100,
      min: [0, 'Contribution credits cannot be negative']
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving if modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare user input password with hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Custom JSON serialization (exclude password)
userSchema.methods.toJSON = function () {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
