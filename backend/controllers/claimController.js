const Claim = require('../models/Claim');
const { uploadToGridFS } = require('../middlewares/uploadMiddleware');
const { getGridFSBucket } = require('../config/db');
const mongoose = require('mongoose');

// Fallback timeline generator for existing database claims without history
const getFallbackTimeline = (claim) => {
  const timeline = [];
  const createdAt = claim.createdAt || new Date();
  
  timeline.push({
    stage: 'Claim Submitted',
    title: 'Claim submitted',
    timestamp: createdAt,
    activityDetails: 'Claim folder opened online'
  });
  
  if (claim.documents && claim.documents.length > 0) {
    timeline.push({
      stage: 'Documents Verified',
      title: 'Documents received',
      timestamp: createdAt,
      activityDetails: `${claim.documents.length} document(s) uploaded successfully`
    });
  }
  
  if (claim.assignedTo) {
    const agentName = claim.assignedTo.name || 'Rahul';
    timeline.push({
      stage: 'Under Review',
      title: `Assigned to Agent ${agentName}`,
      timestamp: claim.updatedAt || new Date(),
      activityDetails: 'Assigned for manual review'
    });
  }
  
  if (claim.status === 'Under Review' || claim.status === 'Approved' || claim.status === 'Settlement Processing' || claim.status === 'Settled' || claim.status === 'Rejected') {
    timeline.push({
      stage: 'Under Review',
      title: 'Under review',
      timestamp: claim.updatedAt || new Date(),
      activityDetails: 'Agent started manual verification'
    });
  }
  
  if (claim.status === 'Approved' || claim.status === 'Settlement Processing' || claim.status === 'Settled') {
    timeline.push({
      stage: 'Approved',
      title: 'Claim Approved',
      timestamp: claim.updatedAt || new Date(),
      activityDetails: `Approved by Agent ${claim.assignedTo?.name || 'Rahul'}`
    });
  } else if (claim.status === 'Rejected') {
    timeline.push({
      stage: 'Rejected',
      title: 'Claim Rejected',
      timestamp: claim.updatedAt || new Date(),
      activityDetails: `Rejected by Agent ${claim.assignedTo?.name || 'Rahul'}`
    });
  }
  
  if (claim.kycDetails && claim.kycDetails.submittedAt) {
    timeline.push({
      stage: 'KYC Completed',
      title: 'KYC Completed',
      timestamp: claim.kycDetails.submittedAt,
      activityDetails: 'Aadhar, PAN, and Bank details verified'
    });
    timeline.push({
      stage: 'Settlement Processing',
      title: 'Settlement Processing',
      timestamp: claim.kycDetails.submittedAt,
      activityDetails: 'Direct bank payout initiated'
    });
  }
  
  if (claim.status === 'Settled') {
    timeline.push({
      stage: 'Settled',
      title: 'Claim Settled',
      timestamp: claim.updatedAt || new Date(),
      activityDetails: 'Direct payout processed. Funds sent to bank account.'
    });
  }
  
  return timeline;
};

const ensureTimeline = (claim) => {
  const c = claim.toObject ? claim.toObject() : claim;
  if (!c.timeline || c.timeline.length === 0) {
    c.timeline = getFallbackTimeline(c);
  }
  return c;
};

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

    const timeline = [
      {
        stage: 'Claim Submitted',
        title: 'Claim submitted',
        timestamp: new Date(),
        activityDetails: 'Claim folder opened online'
      }
    ];

    if (uploadedDocuments.length > 0) {
      timeline.push({
        stage: 'Documents Verified',
        title: 'Documents received',
        timestamp: new Date(),
        activityDetails: `${uploadedDocuments.length} document(s) uploaded successfully`
      });
    }

    const claim = await Claim.create({
      title,
      description,
      insuranceType,
      claimAmount: parseFloat(claimAmount),
      customer: req.user._id,
      documents: uploadedDocuments,
      timeline,
      aiAnalysis
    });

    const resultClaim = ensureTimeline(claim);

    // Real-time event emission
    if (req.io) {
      req.io.emit('newClaimSubmitted', resultClaim);
    }

    res.status(201).json(resultClaim);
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
    const claimsObj = claims.map(c => ensureTimeline(c));
    res.status(200).json(claimsObj);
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

    const claim = await Claim.findById(id).populate('assignedTo customer');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    const oldStatus = claim.status;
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

    // Ensure timeline is initialized if it wasn't
    if (!claim.timeline || claim.timeline.length === 0) {
      claim.timeline = getFallbackTimeline(claim);
    }

    // Get the agent name for timeline updates (either req.user.name or populated assignedTo)
    const agentName = req.user.name || 'Agent';

    // Push new timeline entries based on the updated status/actions
    const hasAssignmentEntry = claim.timeline.some(t => t.title.startsWith('Assigned to Agent'));
    if (!hasAssignmentEntry) {
      claim.timeline.push({
        stage: 'Under Review',
        title: `Assigned to Agent ${agentName}`,
        timestamp: new Date(),
        activityDetails: 'Assigned for manual review'
      });
    }

    if (status && status !== oldStatus) {
      if (status === 'Under Review') {
        claim.timeline.push({
          stage: 'Under Review',
          title: 'Under review',
          timestamp: new Date(),
          activityDetails: `Agent ${agentName} started manual verification`
        });
      } else if (status === 'Approved') {
        claim.timeline.push({
          stage: 'Approved',
          title: 'Claim Approved',
          timestamp: new Date(),
          activityDetails: `Approved by Agent ${agentName}`
        });
      } else if (status === 'Rejected') {
        claim.timeline.push({
          stage: 'Rejected',
          title: 'Claim Rejected',
          timestamp: new Date(),
          activityDetails: `Rejected by Agent ${agentName}`
        });
      } else if (status === 'Settled') {
        claim.timeline.push({
          stage: 'Settled',
          title: 'Claim Settled',
          timestamp: new Date(),
          activityDetails: `Direct payout processed. Funds sent to bank account.`
        });
      }
    }

    await claim.save();
    
    const updatedClaim = await Claim.findById(id)
      .populate('customer', 'name email phone')
      .populate('assignedTo', 'name');

    const resultClaim = ensureTimeline(updatedClaim);

    // Emit real-time update to ALL agents (global broadcast for dashboard refresh)
    if (req.io) {
      req.io.emit('claimUpdated', resultClaim);

      // Emit targeted notification ONLY to the customer who owns this claim
      if (status && status !== oldStatus) {
        const customerId = resultClaim.customer?._id || resultClaim.customer;
        if (customerId) {
          req.io.to(`customer:${customerId}`).emit('claimStatusChanged', {
            claimId: resultClaim._id,
            claimTitle: resultClaim.title,
            insuranceType: resultClaim.insuranceType,
            oldStatus,
            newStatus: status,
            agentName: req.user.name || 'Agent',
            timestamp: new Date().toISOString(),
          });
        }
      }
    }

    res.status(200).json(resultClaim);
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

    const claim = await Claim.findById(id).populate('assignedTo customer');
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

    // Ensure timeline is initialized
    if (!claim.timeline || claim.timeline.length === 0) {
      claim.timeline = getFallbackTimeline(claim);
    }

    // Update status to 'Settlement Processing'
    claim.status = 'Settlement Processing';
    
    // Add timeline entries
    claim.timeline.push({
      stage: 'KYC Completed',
      title: 'KYC Completed',
      timestamp: new Date(),
      activityDetails: 'Aadhar, PAN, and Bank details verified'
    });

    claim.timeline.push({
      stage: 'Settlement Processing',
      title: 'Settlement Processing',
      timestamp: new Date(),
      activityDetails: 'Direct bank payout initiated'
    });

    await claim.save();

    const updatedClaim = await Claim.findById(id)
      .populate('customer', 'name email phone')
      .populate('assignedTo', 'name');

    const resultClaim = ensureTimeline(updatedClaim);

    // Emit real-time update
    if (req.io) {
      req.io.emit('claimUpdated', resultClaim);
    }

    res.status(200).json(resultClaim);
  } catch (error) {
    console.error("Submit KYC Error:", error);
    res.status(500).json({ message: error.message });
  }
};
