// ============================================================
// CONFIG & STATE
// ============================================================
const CONFIG = { /* ... ton CONFIG actuel ... */ };

// Ton code complet pour les tokens (fetch, render, etc.) reste ici

// ============================================================
// PHANTOM WALLET — VERSION FINALE
// ============================================================
let connectedWallet = null;
const connectWalletBtn = document.getElementById('connectWalletBtn');

function getPhantomProvider() {
  if ('solana' in window && window.solana?.isPhantom) return window.solana;
  return null;
}

function updateWalletButton(address = null) {
  if (!connectWalletBtn) return;
  if (address) {
    const short = `${address.slice(0,6)}...${address.slice(-4)}`;
    connectWalletBtn.innerHTML = `<span style="color:#00ff9f">●</span> ${short}`;
    connectWalletBtn.style.background = 'rgba(0, 255, 140, 0.15)';
    connectWalletBtn.style.border = '1px solid #00ff9f';
    connectWalletBtn.style.color = '#00ff9f';
  } else {
    connectWalletBtn.textContent = 'Connect Wallet';
    connectWalletBtn.style.background = '';
    connectWalletBtn.style.border = '';
    connectWalletBtn.style.color = '';
  }
}

async function connectPhantomWallet() {
  const provider = getPhantomProvider();
  if (!provider) {
    showToast("Phantom Wallet n'est pas installé", true);
    window.open('https://phantom.app', '_blank');
    return;
  }

  try {
    const resp = await provider.connect();
    connectedWallet = resp.publicKey.toString();
    
    updateWalletButton(connectedWallet);
    localStorage.setItem('connectedWallet', connectedWallet);
    showToast('✅ Wallet connecté !');

    if (typeof window.updateConnectedWallet === 'function') {
      window.updateConnectedWallet(connectedWallet);
    }
  } catch (err) {
    showToast('Connexion annulée', true);
  }
}

function disconnectWallet() {
  const provider = getPhantomProvider();
  if (provider) provider.disconnect();
  connectedWallet = null;
  localStorage.removeItem('connectedWallet');
  updateWalletButton(null);
  showToast('Wallet déconnecté');
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('connectedWallet');
  if (saved) {
  connectedWallet = saved;
  updateWalletButton(saved);
}

  if (connectWalletBtn) {
    connectWalletBtn.addEventListener('click', () => {
      if (connectedWallet) {
        if (confirm("Déconnecter le wallet ?")) disconnectWallet();
      } else {
        connectPhantomWallet();
      }
    });
  }
});