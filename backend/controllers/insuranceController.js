const Insurance = require('../models/Insurance');

const defaultPlans = [
  { category: 'health', name: 'Individual Shield', price: '₹499/mo', coverAmount: '₹5 Lakh cover', amountLimit: 500000, features: ['Single individual cover', 'Cashless hospitalization', 'Pre-existing after 2 yrs', '24x7 AI claim support'], isPopular: false },
  { category: 'health', name: 'Family Floater', price: '₹899/mo', coverAmount: '₹10 Lakh cover', amountLimit: 1000000, features: ['Up to 4 family members', 'Maternity & newborn cover', 'Critical illness rider', 'Free annual health check'], isPopular: true },
  { category: 'health', name: 'Super Top-Up', price: '₹299/mo', coverAmount: '₹20 Lakh cover', amountLimit: 2000000, features: ['Top-up existing policy', 'High deductible savings', 'Senior citizen friendly', 'Recharge benefit included'], isPopular: false },
  { category: 'auto', name: 'Third Party', price: '₹2,000/yr', coverAmount: 'Mandatory Cover', amountLimit: 100000, features: ['Third-party liability', 'Legal compliance', 'Personal accident cover', 'Govt mandated policy'], isPopular: false },
  { category: 'auto', name: 'Comprehensive', price: '₹8,500/yr', coverAmount: 'Own + Third Party', amountLimit: 500000, features: ['Own damage coverage', 'Natural calamity protection', 'Theft & vandalism', 'Free towing service'], isPopular: true },
  { category: 'auto', name: 'Bumper to Bumper', price: '₹14,000/yr', coverAmount: 'Zero Depreciation', amountLimit: 1000000, features: ['Zero depreciation settlement', 'Engine protection cover', 'Return to invoice', 'Consumables cover'], isPopular: false },
  { category: 'home', name: 'Structure Only', price: '₹1,200/yr', coverAmount: 'Building Cover', amountLimit: 5000000, features: ['Structural damage', 'Fire & earthquake cover', 'Explosion protection', 'Rental income loss'], isPopular: false },
  { category: 'home', name: 'Home Shield', price: '₹2,800/yr', coverAmount: 'Building + Contents', amountLimit: 7500000, features: ['Structure + belongings', 'Electronics & appliances', 'Jewellery & valuables', 'Burglary & theft'], isPopular: true },
  { category: 'home', name: 'Premium Guard', price: '₹4,500/yr', coverAmount: 'Comprehensive Home', amountLimit: 10000000, features: ['Complete protection', 'Public liability cover', 'Alternate accommodation', 'Art & antique cover'], isPopular: false },
  { category: 'life', name: 'Term Life', price: '₹650/mo', coverAmount: '₹1 Cr cover', amountLimit: 10000000, features: ['Pure death benefit', 'Low premium high cover', 'Terminal illness benefit', 'Premium waiver on disability'], isPopular: false },
  { category: 'life', name: 'Endowment Plan', price: '₹3,200/mo', coverAmount: '₹25L + bonus', amountLimit: 2500000, features: ['Death + maturity benefit', 'Guaranteed additions', 'Loan against policy', 'Tax-free maturity'], isPopular: true },
  { category: 'life', name: 'ULIP Gold', price: '₹5,000/mo', coverAmount: 'Market-linked', amountLimit: 5000000, features: ['Insurance + investment', 'Fund switching allowed', 'Partial withdrawal allowed', 'Loyalty additions from yr 6'], isPopular: false }
];

exports.getInsurances = async (req, res) => {
  try {
    let insurances = await Insurance.find();
    if (insurances.length === 0) {
      // Seed default plans
      await Insurance.insertMany(defaultPlans);
      insurances = await Insurance.find();
    }
    res.status(200).json({ success: true, count: insurances.length, data: insurances });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.createInsurance = async (req, res) => {
  try {
    const insurance = await Insurance.create(req.body);
    
    // Emit real-time event for strategy dashboard
    if (req.io) {
      req.io.emit('insuranceCreated', insurance);
    }
    
    res.status(201).json({ success: true, data: insurance });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateInsurance = async (req, res) => {
  try {
    const insurance = await Insurance.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!insurance) {
      return res.status(404).json({ success: false, message: 'Insurance plan not found' });
    }
    
    // Emit real-time event
    if (req.io) {
      req.io.emit('insuranceUpdated', insurance);
    }
    
    res.status(200).json({ success: true, data: insurance });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteInsurance = async (req, res) => {
  try {
    const insurance = await Insurance.findByIdAndDelete(req.params.id);
    if (!insurance) {
      return res.status(404).json({ success: false, message: 'Insurance plan not found' });
    }
    
    // Emit real-time event
    if (req.io) {
      req.io.emit('insuranceDeleted', req.params.id);
    }
    
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
