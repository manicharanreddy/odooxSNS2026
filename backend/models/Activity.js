const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  stop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stop',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Activity name is required'],
    trim: true,
    maxlength: [100, 'Activity name cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Activity category is required'],
    trim: true,
    enum: {
      values: ['sightseeing', 'food', 'adventure', 'shopping', 'other'],
      message: 'Category must be sightseeing, food, adventure, shopping, or other'
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  cost: {
    type: Number,
    min: [0, 'Cost cannot be negative']
  },
  startDatetime: {
    type: Date
  },
  endDatetime: {
    type: Date
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  }
}, {
  timestamps: true
});

// Transform the _id field to id in JSON output
activitySchema.set('toJSON', {
  transform: function(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Activity', activitySchema);