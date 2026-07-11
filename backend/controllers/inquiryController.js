const Inquiry = require('../models/Inquiry');
const sendEmail = require('../utils/sendEmail');

// Submit a new inquiry (Customer or Guest)
exports.createInquiry = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }

    const inquiry = await Inquiry.create({
      name,
      email,
      subject: subject || 'General Inquiry',
      message
    });

    // Emit real-time event so agents see it immediately
    if (req.io) {
      req.io.emit('newInquirySubmitted', inquiry);
    }

    res.status(201).json(inquiry);
  } catch (error) {
    console.error("Create Inquiry Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get all inquiries (Agent only)
exports.getInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find()
      .populate('repliedBy', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(inquiries);
  } catch (error) {
    console.error("Get Inquiries Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Reply to an inquiry (Agent only)
exports.replyToInquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    if (!reply) {
      return res.status(400).json({ message: 'Reply content is required' });
    }

    const inquiry = await Inquiry.findById(id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    inquiry.status = 'Resolved';
    inquiry.reply = reply;
    inquiry.repliedBy = req.user._id;
    inquiry.repliedAt = new Date();

    await inquiry.save();

    const updatedInquiry = await Inquiry.findById(id).populate('repliedBy', 'name');

    // Emit real-time update
    if (req.io) {
      req.io.emit('inquiryUpdated', updatedInquiry);
    }

    // Attempt to send email to the customer
    try {
      await sendEmail({
        email: inquiry.email,
        subject: `Re: ${inquiry.subject || 'ClaimNest Support Inquiry'}`,
        message: `Hello ${inquiry.name},\n\nAn agent has responded to your ClaimNest inquiry:\n\n"${reply}"\n\nIf you have further questions, feel free to reply to this email or start a chat in our portal.\n\nBest regards,\nClaimNest Support Team`
      });
    } catch (emailError) {
      console.warn("SMTP email notification failed, marked resolved in DB:", emailError.message);
    }

    res.status(200).json(updatedInquiry);
  } catch (error) {
    console.error("Reply to Inquiry Error:", error);
    res.status(500).json({ message: error.message });
  }
};
