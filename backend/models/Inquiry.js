const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String },
  message: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Resolved'], 
    default: 'Pending' 
  },
  reply: { type: String },
  repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
  repliedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Inquiry', inquirySchema);
