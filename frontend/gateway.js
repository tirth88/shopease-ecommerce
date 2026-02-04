// gateway.js
(function(){
  const yearSelect = document.getElementById('expyear');
  const now = new Date();
  const start = now.getFullYear();
  for(let i=0;i<12;i++){ const opt = document.createElement('option'); opt.text = String(start + i); opt.value = String(start + i); yearSelect.add(opt); }

  const form = document.getElementById('gatewayForm');
  const msg = document.getElementById('gatewayMessage');
  const gatewayMode = document.getElementById('gatewayMode');
  const stripeKeyInput = document.getElementById('stripeKey');

  // Stripe state
  let stripe = null;
  let elements = null;
  let cardElement = null;

  gatewayMode.addEventListener('change', updateGatewayUI);

  function updateGatewayUI(){
    const mode = gatewayMode.value;
    if(mode === 'stripe'){
      // show stripe key input and load stripe if key present
      if(stripeKeyInput.value){ loadStripeIfNeeded(stripeKeyInput.value); }
    }
  }

  stripeKeyInput.addEventListener('change', ()=>{
    if(gatewayMode.value === 'stripe') loadStripeIfNeeded(stripeKeyInput.value);
  });

  function loadStripeIfNeeded(key){
    if(!key) return showError('Enter a Stripe publishable key or switch to Mock.');
    if(window.Stripe && stripe && stripe._key === key) return; // already loaded

    // load Stripe.js dynamically
    if(!window.Stripe){
      const s = document.createElement('script');
      s.src = 'https://js.stripe.com/v3/';
      s.onload = () => initStripe(key);
      s.onerror = () => showError('Failed to load Stripe.js');
      document.head.appendChild(s);
    } else {
      initStripe(key);
    }
  }

  function initStripe(key){
    try{
      stripe = Stripe(key);
      stripe._key = key;
      elements = stripe.elements();
      const style = { base: { fontSize: '14px', color: '#1b2b37' } };
      if(cardElement){ cardElement.unmount(); }
      cardElement = elements.create('card', {style});
      cardElement.mount('#card-element');
      showInfo('Stripe initialized in test mode. Submit to tokenize card (no charge).');
    }catch(e){
      showError('Stripe init error: '+e.message);
    }
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    msg.textContent = '';
    const data = {
      fullname: form.fullname.value.trim(),
      email: form.email.value.trim(),
      address: form.address.value.trim(),
      city: form.city.value.trim(),
      state: form.state.value.trim(),
      zip: form.zip.value.trim(),
      expmonth: form.expmonth.value,
      expyear: form.expyear.value,
      cvv: form.cvv.value.trim()
    };

    if(!data.fullname || !data.email){ return showError('Please provide name and email.'); }
    if(!data.expmonth || !data.expyear){ return showError('Please select expiry month and year.'); }

    if(gatewayMode.value === 'stripe'){
      if(!stripe || !cardElement){ return showError('Stripe not initialized. Provide a valid publishable key.'); }
      stripe.createToken(cardElement).then(function(result){
        if(result.error){ showError(result.error.message || 'Stripe tokenization failed'); }
        else{ showSuccess('Stripe token created: ' + result.token.id + ' (test). Form data below will not be charged.'); form.reset(); }
      }).catch(err=> showError('Stripe error: '+err.message));
    } else {
      // mock validation of card fields (basic)
      const ccnum = (form.ccnum && form.ccnum.value) ? form.ccnum.value.replace(/\s+/g,'') : '';
      if(!/\d{13,19}/.test(ccnum) && !cardElement){
        return showError('Enter a valid card number (mock).');
      }
      showSuccess('Mock payment successful. Thank you, ' + data.fullname + '!');
      form.reset();
    }
  });

  function showError(text){ msg.style.color = 'crimson'; msg.textContent = text; }
  function showSuccess(text){ msg.style.color = 'green'; msg.textContent = text; }
  function showInfo(text){ msg.style.color = '#1f4761'; msg.textContent = text; }
})();
