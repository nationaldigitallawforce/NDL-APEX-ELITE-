// --- CONFIGURATION ---
// PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE:
const API_URL = "https://script.google.com/macros/s/AKfycbym9vYvHOu_9UmI54-7-kUPv-Jg0blrFFdB1b6jJNMhmDdTd91E9q0KAS2AQdv9mPt1/exec"; 

let SESSION_TOKEN = null;
let EXPIRY_TIME = null;
let TIMER_INTERVAL = null;
let USER_IP = "DETECTING...";

// 1. FAST IP TRACE (Cloudflare)
fetch('https://1.1.1.1/cdn-cgi/trace')
  .then(res => res.text())
  .then(data => {
    const ipLine = data.split('\n').find(l => l.startsWith('ip='));
    if(ipLine) USER_IP = ipLine.split('=')[1];
  }).catch(e => USER_IP = "IP_MASKED_BY_NETWORK");

// 2. DYNAMIC CATEGORY LOGIC
document.getElementById('f-category').addEventListener('change', function() {
  const cat = this.value;
  const dynDiv = document.getElementById('dynamic-fields');
  let html = '';

  if (cat === "FRAUD/SCAM CASE") {
    html = `<label class="cyan-label"><i class="material-icons" style="font-size:12px">account_balance</i> FRAUD DETAILS</label>
            <div class="row-grid">
              <input type="number" id="dyn-amt" placeholder="Lost Amount (INR) *" required>
              <input type="text" id="dyn-bank" placeholder="Victim Bank Name *" required>
            </div>
            <input type="text" id="dyn-txn" placeholder="Transaction ID / UTR" style="margin-top:15px;">`;
  } else if (cat === "RELIGIOUS SENTIMENTS HURT") {
    html = `<label class="cyan-label"><i class="material-icons" style="font-size:12px">link</i> OFFENSIVE CONTENT</label>
            <input type="url" id="dyn-url" placeholder="Direct URL to offensive post *" required>
            <input type="text" id="dyn-nature" placeholder="Nature (Video, Image, Text)" style="margin-top:15px;">`;
  } else if (cat === "WOMEN HARRASMENT AND BULLYING CASE") {
    html = `<label class="cyan-label"><i class="material-icons" style="font-size:12px">warning</i> HARASSMENT DETAILS</label>
            <select id="dyn-type" style="margin-bottom:15px; background:#000; color:#fff;" required>
              <option value="" disabled selected>-- Type of Harassment --</option>
              <option>Blackmail / Extortion</option>
              <option>Morphed Photos / Deepfake</option>
              <option>Abusive Threats / Stalking</option>
            </select>
            <input type="text" id="dyn-rel" placeholder="Relationship with Harasser (e.g., Stranger, Ex)">`;
  } else if (cat === "CIVIL CASE") {
    html = `<label class="cyan-label"><i class="material-icons" style="font-size:12px">gavel</i> CIVIL DISPUTE DETAILS</label>
            <input type="text" id="dyn-subject" placeholder="Subject of Dispute (e.g., Property, Contract) *" required>`;
  }

  if (html !== '') { dynDiv.innerHTML = html; dynDiv.style.display = 'block'; } 
  else { dynDiv.style.display = 'none'; }
});

// 3. INITIATE SESSION VIA GITHUB FETCH
document.getElementById('auth-btn').addEventListener('click', async () => {
  const btn = document.getElementById('auth-btn');
  const loader = document.getElementById('auth-loader');
  const msg = document.getElementById('auth-msg');
  
  btn.style.display = 'none'; loader.style.display = 'block'; msg.innerText = "";

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      body: JSON.stringify({ action: "INIT" })
    });
    
    const data = await res.json();
    if(data.success) {
      SESSION_TOKEN = data.token;
      EXPIRY_TIME = data.expiry;
      
      document.getElementById('auth-screen').style.display = 'none';
      document.getElementById('session-hud').style.display = 'flex';
      document.getElementById('form-screen').style.display = 'flex';
      startCountdown();
    } else {
      throw new Error(data.error);
    }
  } catch (error) {
    msg.innerText = "SERVER CONNECTION FAILED. PLEASE CHECK NETWORK OR CORS POLICY.";
    loader.style.display = 'none'; btn.style.display = 'flex';
  }
});

// 4. ZERO-BYPASS TIMER
function startCountdown() {
  TIMER_INTERVAL = setInterval(() => {
    const distance = EXPIRY_TIME - new Date().getTime();
    if (distance <= 0) {
      clearInterval(TIMER_INTERVAL);
      document.body.innerHTML = `<div style="display:flex; height:100vh; align-items:center; justify-content:center; flex-direction:column; background:#000;">
        <i class="material-icons" style="font-size:80px; color:var(--blood);">security</i>
        <h1 style="color:var(--blood); border:none;">SESSION EXPIRED</h1>
        <p style="color:#888;">Security protocol mandates 15-minute limits.</p>
        <button class="btn" style="width:200px; margin-top:20px;" onclick="location.reload()">RESTART</button>
      </div>`;
      return;
    }
    const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((distance % (1000 * 60)) / 1000);
    const display = document.getElementById('timer-display');
    display.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    if(mins < 3) display.classList.add('warning');
  }, 1000);
}

// 5. BASE64 ENCODER
function getFileBase64(fileInputId) {
  return new Promise((resolve, reject) => {
    const file = document.getElementById(fileInputId).files[0];
    if (!file) resolve(null);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve({ data: reader.result.split(',')[1], mime: file.type });
    reader.onerror = e => reject(e);
  });
}

// 6. MASTER SUBMIT 
document.getElementById('submit-btn').addEventListener('click', async () => {
  const category = document.getElementById('f-category').value;
  const vName = document.getElementById('v-name').value.trim();
  const vEmail = document.getElementById('v-email').value.trim();
  const vPhone = document.getElementById('v-phone').value.trim();
  const iDate = document.getElementById('i-date').value;
  const iTime = document.getElementById('i-time').value;
  const iDesc = document.getElementById('i-desc').value.trim();
  const vPhoto = document.getElementById('v-photo').files[0];
  const eFile = document.getElementById('e-file').files[0];
  const isAgreed = document.getElementById('legal-check').checked;

  if(!category || !vName || !vEmail || !vPhone || !iDate || !iTime || !iDesc) return alert("ERROR: Fill all required fields (*).");
  if(!vPhoto || !eFile) return alert("ERROR: Upload both required files.");
  if(!isAgreed) return alert("ERROR: You must agree to the legal declaration.");

  let dynamicData = [];
  try {
      if (category === "FRAUD/SCAM CASE") {
          dynamicData.push(["Lost Amount (INR)", document.getElementById('dyn-amt').value]);
          dynamicData.push(["Bank/Wallet Name", document.getElementById('dyn-bank').value]);
          dynamicData.push(["Transaction ID", document.getElementById('dyn-txn').value || "N/A"]);
      } else if (category === "RELIGIOUS SENTIMENTS HURT") {
          dynamicData.push(["Offensive Post URL", document.getElementById('dyn-url').value]);
          dynamicData.push(["Nature of Content", document.getElementById('dyn-nature').value || "N/A"]);
      } else if (category === "WOMEN HARRASMENT AND BULLYING CASE") {
          dynamicData.push(["Type of Harassment", document.getElementById('dyn-type').value]);
          dynamicData.push(["Relationship", document.getElementById('dyn-rel').value || "N/A"]);
      } else if (category === "CIVIL CASE") {
          dynamicData.push(["Subject of Dispute", document.getElementById('dyn-subject').value]);
      }
  } catch(e) { return alert("Please fill dynamic category fields."); }

  const btn = document.getElementById('submit-btn');
  const loader = document.getElementById('submit-loader');
  const msg = document.getElementById('submit-msg');
  
  btn.style.display = 'none'; loader.style.display = 'block'; msg.innerText = "Encrypting and Uploading to Vault...";

  try {
    const photoObj = await getFileBase64('v-photo');
    const evidenceObj = await getFileBase64('e-file');

    const payload = {
      action: "SUBMIT",
      token: SESSION_TOKEN,
      ipData: USER_IP,
      category: category,
      dynamicData: dynamicData,
      vName: vName, vEmail: vEmail, vPhone: vPhone,
      vAddress: document.getElementById('v-address').value || "Not Provided",
      cName: document.getElementById('c-name').value.trim(),
      cPlatform: document.getElementById('c-platform').value.trim(),
      cId: document.getElementById('c-id').value.trim(),
      iDate: iDate, iTime: iTime, iDesc: iDesc,
      vPhotoData: photoObj.data, vPhotoMime: photoObj.mime,
      evidenceData: evidenceObj.data, evidenceMime: evidenceObj.mime
    };

    const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify(payload) });
    const data = await res.json();

    if(data.success) {
      clearInterval(TIMER_INTERVAL);
      document.getElementById('session-hud').style.display = 'none';
      document.getElementById('form-screen').innerHTML = `
        <div class="glass-panel text-center" style="border-color:#0f0;">
          <i class="material-icons" style="font-size:80px; color:#0f0;">verified_user</i>
          <h1 style="color:#0f0; border:none;">REPORT SECURED</h1>
          <p>Your case has been securely transmitted to the NDL Vault.</p>
          <div style="background:#000; padding:20px; border:1px solid #0f0; border-radius:8px; margin:20px 0;">
            <span style="color:#888; font-size:12px;">OFFICIAL CASE ID</span><br>
            <span style="color:var(--cyan); font-family:monospace; font-size:24px; font-weight:bold;">${data.caseId}</span>
          </div>
          <p style="color:#888; font-size:12px;">Retain this Case ID. All tracking traces have been purged.</p>
        </div>`;
    } else {
      throw new Error(data.error);
    }
  } catch (error) {
    msg.innerText = "UPLOAD FAILED: " + error.message;
    btn.style.display = 'flex'; loader.style.display = 'none';
  }
});
