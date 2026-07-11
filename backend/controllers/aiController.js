const https = require('https');

// Local NLP Rules fallback for offline/simulated AI experience
const getNLPFallbackResponse = (message) => {
  const msg = message.toLowerCase();

  // 1. HELP WITH FINDING INSURANCE
  if (msg.includes('find') || msg.includes('perfect') || msg.includes('select') || msg.includes('choose') || msg.includes('offer') || msg.includes('types')) {
    return {
      text: `Hello! I am your **ClaimNest AI Assistant**. I can help you find the perfect insurance policy for your needs. Here are our main insurance policy portfolios:

1. 🏥 **Health Nest Care**: Covers medical bills, prescription meds, hospitalization, and diagnostic tests.
2. 🚗 **Auto Nest Guard**: Shield protection for vehicle damage, accidents, third-party liability, and road assistance.
3. 🏡 **Home Nest Shield**: Covers property structure damage, fire, natural disasters, and internal assets.
4. 👥 **Life Nest Legacy**: Comprehensive family protection and financial safety net.

*Which sector of coverage matches your current priority? Let me know and I will list the exact documents needed to register/claim!*`,
      suggestedAction: 'find_insurance'
    };
  }

  // 2. DOCUMENT CHECKER / CLAIM FILING BY TYPE
  if (msg.includes('auto') || msg.includes('car') || msg.includes('vehicle') || msg.includes('accident') || msg.includes('crash')) {
    return {
      text: `To file an **Auto Nest Guard Claim** online, you do not need to visit the bank. You will need to provide these digital files:
*   📝 **Accident / Police Report** (Proof of incident details)
*   💳 **Driver's License Copy**
*   🛠️ **Repair Quote / Invoice** from an authorized service station
*   📸 **Photos of Damage** (Front, sides, and affected areas)

*I can launch the Auto Claim portal for you now. Would you like to proceed with document uploads?*`,
      suggestedAction: 'trigger_claim_form',
      insuranceType: 'Auto',
      requiredDocuments: ['Accident Report', 'Driver License', 'Repair Invoice', 'Damage Photos']
    };
  }

  if (msg.includes('health') || msg.includes('medical') || msg.includes('hospital') || msg.includes('doctor') || msg.includes('bill')) {
    return {
      text: `To file a **Health Nest Care Claim** online, please upload the following documents:
*   🧾 **Hospital / Medical Bill** (Itemized receipt of all costs)
*   💊 **Prescription Receipt** signed by the practitioner
*   🧪 **Diagnostic / Lab Reports** (if any tests were conducted)
*   🆔 **Government-issued ID Proof**

*I can open the Health Claim form for you instantly. Would you like to upload your medical documents?*`,
      suggestedAction: 'trigger_claim_form',
      insuranceType: 'Health',
      requiredDocuments: ['Hospital Bill', 'Practitioner Prescription', 'Lab Report', 'ID Proof']
    };
  }

  if (msg.includes('home') || msg.includes('house') || msg.includes('property') || msg.includes('fire') || msg.includes('flood')) {
    return {
      text: `To file a **Home Nest Shield Claim** online, the required documents are:
*   📸 **Property Damage Photos**
*   📄 **Property Deed / Ownership Certificate**
*   🔨 **Repair / Reconstruction Estimation Quote**
*   📦 **Inventory list of damaged assets**

*I can launch the Home Claim submission portal for you. Should we initiate this now?*`,
      suggestedAction: 'trigger_claim_form',
      insuranceType: 'Home',
      requiredDocuments: ['Damage Photos', 'Property Deed', 'Repair Quote', 'Inventory List']
    };
  }

  if (msg.includes('life') || msg.includes('death') || msg.includes('family') || msg.includes('bequest')) {
    return {
      text: `To initiate a **Life Nest Legacy Claim**, you will need to submit:
*   📜 **Death Certificate** (official copy)
*   📑 **Original Policy Document** (copy)
*   🆔 **Beneficiary Identity Proof**
*   🏦 **Bank Account details** for payout routing

*I can open the online claim form. Let me know if you are ready to proceed.*`,
      suggestedAction: 'trigger_claim_form',
      insuranceType: 'Life',
      requiredDocuments: ['Death Certificate', 'Policy Document', 'Beneficiary ID', 'Bank details']
    };
  }

  // DEFAULT CONVERSATIONAL RESPONSE
  return {
    text: `Welcome to **ClaimNest AI Portal**! 🦅

I can guide you online through:
- Finding the right insurance policy
- Informing you on what documents are needed
- Launching the document upload portal instantly so you don't have to visit bank branches

*Tell me, are you looking to buy a new policy or submit a claims folder? (e.g., say "health claim" or "auto insurance")*`,
    suggestedAction: 'general_help'
  };
};

// Main Chat Controller (Uses Gemini API or NLP Fallback)
exports.chatWithAI = async (req, res) => {
  const { message, chatHistory } = req.body;

  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!geminiApiKey) {
    // Return NLP Fallback if API key is not configured
    const fallback = getNLPFallbackResponse(message);
    return res.status(200).json(fallback);
  }

  // If Gemini API Key is present, query Google's Gemini v1.5 API using HTTPS
  const systemPrompt = `You are the ClaimNest AI Assistant, a premium and helpful insurance agent.
Your goal is to help customers find their perfect insurance policy (Health, Auto, Home, Life) and guide them to claim online without going to banks.
Always list the exact documents needed for the claim.
If the customer wants to file a claim, give clear instructions and conclude with a specific trigger string matching their selection:
[TRIGGER_CLAIM:Auto], [TRIGGER_CLAIM:Health], [TRIGGER_CLAIM:Home], or [TRIGGER_CLAIM:Life].
Keep responses professional, responsive, and format with markdown.`;

  // Build Gemini Contents
  const contents = [
    { role: 'user', parts: [{ text: systemPrompt }] },
  ];

  // Map history
  if (chatHistory && Array.isArray(chatHistory)) {
    chatHistory.forEach(chat => {
      contents.push({
        role: chat.sender === 'user' ? 'user' : 'model',
        parts: [{ text: chat.text }]
      });
    });
  }

  // Add user message
  contents.push({
    role: 'user',
    parts: [{ text: message }]
  });

  const postData = JSON.stringify({ contents });

  const options = {
    hostname: 'generativelanguage.googleapis.com',
    path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const request = https.request(options, (response) => {
    let responseData = '';

    response.on('data', (chunk) => {
      responseData += chunk;
    });

    response.on('end', () => {
      try {
        const jsonResponse = JSON.parse(responseData);
        if (jsonResponse.candidates && jsonResponse.candidates[0]?.content?.parts[0]?.text) {
          const aiText = jsonResponse.candidates[0].content.parts[0].text;
          
          // Check for trigger actions
          let suggestedAction = 'general_help';
          let insuranceType = '';
          let requiredDocuments = [];

          if (aiText.includes('[TRIGGER_CLAIM:Auto]')) {
            suggestedAction = 'trigger_claim_form';
            insuranceType = 'Auto';
            requiredDocuments = ['Accident Report', 'Driver License', 'Repair Invoice', 'Damage Photos'];
          } else if (aiText.includes('[TRIGGER_CLAIM:Health]')) {
            suggestedAction = 'trigger_claim_form';
            insuranceType = 'Health';
            requiredDocuments = ['Hospital Bill', 'Practitioner Prescription', 'Lab Report', 'ID Proof'];
          } else if (aiText.includes('[TRIGGER_CLAIM:Home]')) {
            suggestedAction = 'trigger_claim_form';
            insuranceType = 'Home';
            requiredDocuments = ['Damage Photos', 'Property Deed', 'Repair Quote', 'Inventory List'];
          } else if (aiText.includes('[TRIGGER_CLAIM:Life]')) {
            suggestedAction = 'trigger_claim_form';
            insuranceType = 'Life';
            requiredDocuments = ['Death Certificate', 'Policy Document', 'Beneficiary ID', 'Bank details'];
          }

          res.status(200).json({
            text: aiText,
            suggestedAction,
            insuranceType,
            requiredDocuments
          });
        } else {
          // If Gemini response structure is unexpected, use fallback
          console.warn("Unexpected Gemini API response structure. Falling back to local NLP.");
          res.status(200).json(getNLPFallbackResponse(message));
        }
      } catch (err) {
        console.error("Gemini Response Parse Error:", err);
        res.status(200).json(getNLPFallbackResponse(message));
      }
    });
  });

  request.on('error', (err) => {
    console.error("Gemini Request Error:", err);
    res.status(200).json(getNLPFallbackResponse(message));
  });

  request.write(postData);
  request.end();
};
