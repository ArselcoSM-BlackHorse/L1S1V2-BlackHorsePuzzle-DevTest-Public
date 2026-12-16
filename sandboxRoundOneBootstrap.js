(function () {
  const projectPath = '/L1S1V2-BlackHorsePuzzle-DevTest-Public/';
  const backendOrigin = 'https://backend-xsollablackhorsepuzzle.onrender.com';
  window.SandboxRuntime = { mode: 'sandbox', roundOneTrial: false, paymentTest: true, paidRoundIntegration: true };
  window.BACKEND_URL = '';
  try {
    if (window.location.origin !== window.SANDBOX_PAYMENT_FRONTEND_ORIGIN ||
        window.SANDBOX_PAYMENT_FRONTEND_ORIGIN !== 'https://arselcosm-blackhorse.github.io' ||
        ![projectPath, `${projectPath}index.html`].includes(window.location.pathname) ||
        window.SANDBOX_PAYMENT_BACKEND_URL !== backendOrigin) {
      throw new Error('Invalid DevTest frontend or backend address');
    }
    if (navigator.serviceWorker?.controller) {
      throw new Error('DevTest cannot start while a service worker controls this page');
    }
    window.BACKEND_URL = backendOrigin;
    delete window.SandboxBootstrapError;
  } catch (error) {
    window.SandboxBootstrapError = 'Sandbox test is not configured safely.';
    console.error(window.SandboxBootstrapError, error);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const banner = document.createElement('div');
    banner.textContent = window.SandboxBootstrapError || 'SANDBOX - NO REAL MONEY';
    banner.style.cssText = 'position:fixed;top:0;left:max(8px,calc(50vw - 75vh + 8px));' +
      'width:max-content;max-width:min(24vw,36vh);box-sizing:border-box;z-index:2147483647;' +
      'padding:4px 8px;background:#713f12;color:white;text-align:center;' +
      'font-size:13px;font-weight:bold;pointer-events:none';
    document.body.appendChild(banner);
  });
})();
