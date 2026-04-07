document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. STATE VARIABLES
  // ==========================================
  let allNFTs = [];
  let currentPage = 1;
  let itemsPerPage = window.innerWidth <= 768 ? 20 : 36;
  let userAddress = null;
  const mintPriceETH = 0.000233; // Updated to 0.000233 ETH

  // ==========================================
  // 2. DOM ELEMENTS
  // ==========================================
  const gridContainer = document.getElementById("nft-grid");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const pageIndicator = document.getElementById("page-indicator");

  const detailsPanel = document.getElementById("details-panel");
  const closeDetailsBtn = document.getElementById("close-details-btn");
  const selectedImg = document.getElementById("selected-img");
  const selectedId = document.getElementById("selected-id");
  const attrBg = document.getElementById("attr-bg");
  const attrPal = document.getElementById("attr-pal");
  const attrExp = document.getElementById("attr-exp");
  const attrMou = document.getElementById("attr-mou");

  const mintBtn = document.getElementById("mint-btn");
  const mintQuantityInput = document.getElementById("mint-quantity");

  const connectBtn = document.querySelector(".connect-btn");
  const walletModal = document.getElementById("wallet-modal");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const walletBtns = document.querySelectorAll(".wallet-btn");

  // ==========================================
  // 3. CORE FUNCTIONS
  // ==========================================
  async function loadNFTData() {
    try {
      const response = await fetch("_metadata.json");
      if (!response.ok) throw new Error("No metadata found");
      allNFTs = await response.json();

      const totalMinted = allNFTs.filter((nft) => nft.minted === true).length;
      const mintedCounterSpan = document.getElementById("minted-counter");
      if (mintedCounterSpan) {
        mintedCounterSpan.innerText = `${totalMinted}/${allNFTs.length}`;
      }

      renderGallery(currentPage);
    } catch (error) {
      console.error("Error loading JSON:", error);
    }
  }

  function renderGallery(page) {
    gridContainer.innerHTML = "";

    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const nftsToDisplay = allNFTs.slice(startIndex, endIndex);

    nftsToDisplay.forEach((nft) => {
      const card = document.createElement("div");
      card.className = "alien-card";

      let rawId = String(nft.id).replace("#", "");
      const formattedId = `#${rawId.padStart(4, "0")}`;
      const imagePath = nft.image || `images/${rawId}.png`;

      // --- NEW: SMOOTH IMAGE LOADING LOGIC ---
      const img = document.createElement("img");
      img.src = imagePath;
      img.alt = `XIbalba ${formattedId}`;
      img.loading = "lazy";

      // Hide it initially
      img.style.opacity = "0";
      img.style.transition = "opacity 0.4s ease-in-out";

      // Only fade it in once it is 100% downloaded
      img.onload = () => {
        img.style.opacity = "1";
      };

      card.appendChild(img);
      // ---------------------------------------

      // CLICK TO VIEW STATS
      card.addEventListener("click", () => {
        document
          .querySelectorAll(".alien-card")
          .forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");

        selectedId.innerText = formattedId;
        selectedImg.src = imagePath;

        if (nft.attrs) {
          attrBg.innerText = nft.attrs.bg || "--";
          attrPal.innerText = nft.attrs.pal || "--";
          attrExp.innerText = nft.attrs.exp || "--";
          attrMou.innerText = nft.attrs.mouth || "--";
        }

        detailsPanel.classList.remove("hidden");

        // Reset input to 1 every time they open a new alien
        mintQuantityInput.value = 1;
        updateMintButton();
      });

      gridContainer.appendChild(card);
    });

    const totalPages = Math.ceil(allNFTs.length / itemsPerPage) || 1;
    if (pageIndicator) pageIndicator.innerText = `PAGE ${page}/${totalPages}`;
    prevBtn.disabled = page === 1;
    nextBtn.disabled = page >= totalPages;
  }

  // --- DYNAMIC PRICE UPDATER ---
  function updateMintButton() {
    let qty = parseInt(mintQuantityInput.value);

    // FIXED: Now safely allows up to 50 aliens!
    if (qty > 50) {
      qty = 50;
      mintQuantityInput.value = 50;
    }
    if (qty < 1) {
      qty = 1;
      mintQuantityInput.value = 1;
    }
    if (isNaN(qty)) {
      qty = 1;
    }

    // FIXED: Keeps the tiny decimals accurate for your 0.000233 price
    const totalETH = parseFloat((qty * mintPriceETH).toFixed(6));
    mintBtn.innerText = `MINT ${qty} ${qty > 1 ? "ALIENS" : "ALIEN"} (${totalETH} ETH)`;
  }

  // Listen for the user typing in the box
  if (mintQuantityInput) {
    mintQuantityInput.addEventListener("input", updateMintButton);
  }

  // ==========================================
  // 4. EVENT LISTENERS
  // ==========================================
  if (closeDetailsBtn) {
    closeDetailsBtn.addEventListener("click", () => {
      detailsPanel.classList.add("hidden");
      document
        .querySelectorAll(".alien-card")
        .forEach((c) => c.classList.remove("selected"));
    });
  }

  prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderGallery(currentPage);
    }
  });

  nextBtn.addEventListener("click", () => {
    if (currentPage < Math.ceil(allNFTs.length / itemsPerPage)) {
      currentPage++;
      renderGallery(currentPage);
    }
  });

  connectBtn.addEventListener("click", () =>
    walletModal.classList.remove("hidden"),
  );
  closeModalBtn.addEventListener("click", () =>
    walletModal.classList.add("hidden"),
  );

  walletBtns.forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      if (
        e.target.textContent === "MetaMask" &&
        typeof window.ethereum !== "undefined"
      ) {
        try {
          const accounts = await window.ethereum.request({
            method: "eth_requestAccounts",
          });
          userAddress = accounts[0];
          connectBtn.innerText = `[${userAddress.substring(0, 6)}...${userAddress.substring(userAddress.length - 4)}]`;
          connectBtn.style.color = "#00ffcc";
          walletModal.classList.add("hidden");
        } catch (error) {
          console.error("User denied connection", error);
        }
      }
    });
  });

  // --- MINT BUTTON LOGIC ---
  mintBtn.addEventListener("click", async () => {
    if (!userAddress) {
      alert("PLEASE CONNECT WALLET FIRST!");
      walletModal.classList.remove("hidden");
      return;
    }

    const qty = parseInt(mintQuantityInput.value) || 1;

    // REPLACE THIS with your actual receiving wallet address
    const myReceivingWallet = "0xYourWalletAddressGoesHere";

    // Calculate total WEI based on quantity typed (Safe decimal math)
    const totalETH = qty * mintPriceETH;
    const priceInWei = BigInt(Math.round(totalETH * 1e18));
    const priceInHex = "0x" + priceInWei.toString(16);

    mintBtn.innerText = "WAITING...";
    mintBtn.disabled = true;

    try {
      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          { to: myReceivingWallet, from: userAddress, value: priceInHex },
        ],
      });

      console.log("Tx:", txHash);
      alert(`Payment successful! You minted ${qty} aliens.`);
      updateMintButton();
      mintBtn.disabled = false;
    } catch (error) {
      console.error("Failed:", error);
      alert("Payment canceled or failed.");
      updateMintButton();
      mintBtn.disabled = false;
    }
  });

  loadNFTData();
});
