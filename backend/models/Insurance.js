const mongoose = require('mongoose');

const insuranceSchema = new mongoose.Schema({
  category: { 
    type: String, 
    enum: ['health', 'auto', 'home', 'life'], 
    required: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  price: { 
    type: String, 
    required: true 
  },
  coverAmount: { 
    type: String, 
    required: true 
  },
  amountLimit: { 
    type: Number, 
    required: true 
  },
  features: [{ 
    type: String 
  }],
  isPopular: { 
    type: Boolean, 
    default: false 
  }
}, { timestamps: true });

module.exports = mongoose.model('Insurance', insuranceSchema);
