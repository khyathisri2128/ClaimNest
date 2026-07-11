const Claim = require('../models/Claim');
const { uploadToGridFS } = require('../middlewares/uploadMiddleware');
const { getGridFSBucket } = require('../config/db');
const mongoose = require('mongoose');

// Create new claim with document uploads to GridFS (Customer only)
exports.createClaim = async (req, res) => {
  try {
    const { title, description, insuranceType, claimAmount } = req.body;
    
    if (!title || !description || !insuranceType || !claimAmount) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const uploadedDocuments = [];
    
    // Upload files to GridFS if present
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploadResult = await uploadToGridFS(file);
        uploadedDocuments.push({
          fileId: uploadResult.fileId,
          filename: uploadResult.filename,
          originalName: file.originalname,
          contentType: file.mimetype
        });
      }
    }

    // AI Claim Audit simulation
    const documentCount = uploadedDocuments.length;
    let riskScore = Math.floor(Math.random() * 30) + 5; // Base low risk score
    
    // Risk factors
    if (parseFloat(claimAmount) > 10000) riskScore += 25; // Higher amount = more review needed
    if (documentCount === 0) riskScore += 40; // No documents = high risk audit
    
    let auditStatus = 'Low Risk';
    if (riskScore > 50) auditStatus = 'High Risk - Manual Audit Required';
    else if (riskScore > 25) auditStatus = 'Medium Risk';

    const aiAnalysis = {
      auditStatus,
      riskScore,
      analysisDate: new Date(),
      detectedDocuments: uploadedDocuments.map(d => d.originalName),
      aiRecommendation: riskScore < 30 ? 'Pre-Approve Claim' : 'Requires Detailed Agent Verification'
    };

    const claim = await Claim.create({
      title,
      description,
      insuranceType,
      claimAmount: parseFloat(claimAmount),
      customer: req.user._id,
      documents: uploadedDocuments,
      aiAnalysis
    });

    // Real-time event emission
    if (req.io) {
      req.io.emit('newClaimSubmitted', claim);
    }

    res.status(201).json(claim);
  } catch (error) {
    console.error("Create Claim Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get all claims (Agent sees all, Customer sees own)
exports.getClaims = async (req, res) => {
  try {
    let claims;
    if (req.user.role === 'Agent') {
      claims = await Claim.find()
        .populate('customer', 'name email phone')
        .populate('assignedTo', 'name')
        .sort({ createdAt: -1 });
    } else {
      claims = await Claim.find({ customer: req.user._id })
        .populate('assignedTo', 'name')
        .sort({ createdAt: -1 });
    }
    res.status(200).json(claims);
  } catch (error) {
    console.error("Get Claims Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Update claim status (Agent only)
exports.updateClaimStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, aiNotes } = req.body;

    const claim = await Claim.findById(id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    claim.status = status || claim.status;
    
    if (aiNotes) {
      claim.aiAnalysis = {
        ...claim.aiAnalysis,
        agentNotes: aiNotes
      };
    }
    
    // Automatically assign to the agent who updates it first
    if (!claim.assignedTo) {
      claim.assignedTo = req.user._id;
    }

    await claim.save();
    
    const updatedClaim = await Claim.findById(id)
      .populate('customer', 'name email phone')
      .populate('assignedTo', 'name');

    // Emit real-time update
    if (req.io) {
      req.io.emit('claimUpdated', updatedClaim);
    }

    res.status(200).json(updatedClaim);
  } catch (error) {
    console.error("Update Claim Status Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Download document file from GridFS
exports.downloadDocument = async (req, res) => {
  try {
    const { fileId } = req.params;
    const bucket = getGridFSBucket();
    const objectId = new mongoose.Types.ObjectId(fileId);

    // Find file metadata
    const files = await bucket.find({ _id: objectId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ message: 'Document file not found in storage' });
    }
    
    const fileMetadata = files[0];

    // Set headers
    res.set('Content-Type', fileMetadata.contentType || 'application/octet-stream');
    res.set('Content-Disposition', `attachment; filename="${fileMetadata.filename}"`);

    // Stream download
    const downloadStream = bucket.openDownloadStream(objectId);
    downloadStream.pipe(res);
  } catch (error) {
    console.error("Download Document Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Submit KYC details for approved claim (Customer only)
exports.submitKYC = async (req, res) => {
  try {
    const { id } = req.params;
    const { aadharNumber, panNumber, bankAccount, ifscCode, acceptedTerms } = req.body;

    if (!aadharNumber || !panNumber || !bankAccount || !ifscCode || acceptedTerms !== true) {
      return res.status(400).json({ message: 'All KYC fields are required and terms must be accepted' });
    }

    const claim = await Claim.findById(id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    // Verify ownership
    if (claim.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to perform KYC for this claim' });
    }

    // Verify claim status is Approved
    if (claim.status !== 'Approved') {
      return res.status(400).json({ message: 'Claim must be approved by an agent before submitting KYC' });
    }

    claim.kycDetails = {
      aadharNumber,
      panNumber,
      bankAccount,
      ifscCode,
      acceptedTerms,
      submittedAt: new Date()
    };

    claim.status = 'Settled';
    await claim.save();

    const updatedClaim = await Claim.findById(id)
      .populate('customer', 'name email phone')
      .populate('assignedTo', 'name');

    // Emit real-time update
    if (req.io) {
      req.io.emit('claimUpdated', updatedClaim);
    }

    res.status(200).json(updatedClaim);
  } catch (error) {
    console.error("Submit KYC Error:", error);
    res.status(500).json({ message: error.message });
  }
};

