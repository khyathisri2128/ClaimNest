const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  insuranceType: { 
    type: String, 
    required: true,
    enum: ['Health', 'Auto', 'Home', 'Life']
  },
  claimAmount: { 
    type: Number, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['Pending', 'Under Review', 'Approved', 'Rejected', 'Settlement Processing', 'Settled'], 
    default: 'Pending' 
  },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
  documents: [{
    fileId: { type: mongoose.Schema.Types.ObjectId, required: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    contentType: { type: String }
  }],
  timeline: [{
    stage: { type: String, required: true },
    title: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    activityDetails: { type: String }
  }],
  aiAnalysis: { type: Object },
  kycDetails: {
    aadharNumber: { type: String },
    panNumber: { type: String },
    bankAccount: { type: String },
    ifscCode: { type: String },
    acceptedTerms: { type: Boolean },
    submittedAt: { type: Date }
  }
}, { timestamps: true });

module.exports = mongoose.model('Claim', claimSchema);
