(() => {
  "use strict";

  const HORIZON = "https://horizon-testnet.stellar.org";
  const SAMPLE_ACCOUNT = "GBRTWTVW65NO4AER7W6G5CTVWGZCLQJIKJTAX523Q5GPU6TNJONXOR23";
  const state = { mode: "account", busy: false };
  const form = document.querySelector("#lookup-form");
  const input = document.querySelector("#lookup-input");
  const label = document.querySelector("#lookup-label");
  const prefix = document.querySelector("#input-prefix");
  const help = document.querySelector("#input-help");
  const submit = document.querySelector("#lookup-button");
  const message = document.querySelector("#explorer-message");
  const results = document.querySelector("#results");

  if (!form || !input || !results) return;

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const shortKey = (value) => value ? value.slice(0, 8) + "…" + value.slice(-7) : "—";
  const number = (value, digits = 7) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed.toLocaleString(undefined, { maximumFractionDigits: digits }) : "—";
  };
  const date = (value) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "Unknown date" : parsed.toLocaleString();
  };
  const setMessage = (text, type = "") => {
    message.textContent = text;
    message.className = "explorer-message" + (type ? " " + type : "");
    message.hidden = false;
  };
  const setBusy = (busy) => {
    state.busy = busy;
    submit.disabled = busy;
    submit.innerHTML = busy ? "Loading…" : 'Inspect <span>↗</span>';
    submit.style.opacity = busy ? ".65" : "1";
  };
  const getJson = async (path) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(HORIZON + path, {
        headers: { Accept: "application/json" },
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(data.detail || data.title || (response.status === 404 ? "No matching record was found on Stellar testnet." : "The Horizon service returned an error."));
        error.status = response.status;
        throw error;
      }
      return data;
    } catch (error) {
      if (error.name === "AbortError") throw new Error("The request took too long. Please try again.");
      if (error instanceof TypeError) throw new Error("Could not reach Stellar Horizon. Check your connection and try again.");
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  };

  const renderAccount = async (publicKey) => {
    const account = await getJson("/accounts/" + encodeURIComponent(publicKey));
    const [transactionsResult, operationsResult] = await Promise.all([
      getJson("/accounts/" + encodeURIComponent(publicKey) + "/transactions?order=desc&limit=6"),
      getJson("/accounts/" + encodeURIComponent(publicKey) + "/operations?order=desc&limit=6")
    ]);
    const balances = account.balances || [];
    const txs = transactionsResult._embedded?.records || [];
    const operations = operationsResult._embedded?.records || [];
    const native = balances.find((balance) => balance.asset_type === "native");
    const trustlines = balances.filter((balance) => balance.asset_type !== "native");
    const reserve = (2 + Number(account.subentry_count || 0)) * 0.5;
    const balanceRows = balances.map((balance) => {
      const asset = balance.asset_type === "native" ? "XLM" : (balance.asset_code || "Asset") + " · " + shortKey(balance.asset_issuer);
      return '<tr><td><span class="asset-name">' + escapeHtml(asset) + '</span></td><td>' + escapeHtml(number(balance.balance)) + '</td></tr>';
    }).join("");
    const txRows = txs.map((tx) => '<tr><td><a class="result-link" href="https://stellar.expert/explorer/testnet/tx/' + encodeURIComponent(tx.hash) + '" target="_blank" rel="noreferrer">' + escapeHtml(shortKey(tx.hash)) + '</a></td><td>' + escapeHtml(date(tx.created_at)) + '</td><td>' + escapeHtml(tx.operation_count ?? "—") + ' ops</td></tr>').join("");
    const opRows = operations.map((op) => '<tr><td>' + escapeHtml((op.type || "operation").replaceAll("_", " ")) + '</td><td>' + escapeHtml(op.transaction_successful ? "Successful" : "Unsuccessful") + '</td><td>' + escapeHtml(date(op.created_at)) + '</td></tr>').join("");
    results.innerHTML = '<div class="result-heading"><h3>Account overview</h3><span class="result-tag">TESTNET ACCOUNT</span></div>' +
      '<p class="result-address">' + escapeHtml(publicKey) + '</p>' +
      '<div class="metric-grid">' +
      '<div class="metric"><span>Native balance</span><strong>' + escapeHtml(number(native?.balance)) + ' XLM</strong></div>' +
      '<div class="metric"><span>Sequence number</span><strong>' + escapeHtml(account.sequence || "—") + '</strong></div>' +
      '<div class="metric"><span>Subentries</span><strong>' + escapeHtml(account.subentry_count ?? "0") + '</strong></div>' +
      '<div class="metric"><span>Trustlines / assets</span><strong>' + trustlines.length + '</strong></div>' +
      '<div class="metric"><span>Minimum balance estimate*</span><strong>' + number(reserve, 2) + ' XLM</strong></div>' +
      '<div class="metric"><span>Signers</span><strong>' + (account.signers || []).length + '</strong></div></div>' +
      '<div class="result-subtitle">ACCOUNT BALANCES</div>' +
      (balanceRows ? '<table class="data-table"><thead><tr><th>Asset</th><th>Balance</th></tr></thead><tbody>' + balanceRows + '</tbody></table>' : '<p class="result-address">No balances returned.</p>') +
      '<div class="result-subtitle">RECENT TRANSACTIONS</div>' +
      (txRows ? '<table class="data-table"><thead><tr><th>Transaction</th><th>Created</th><th>Operations</th></tr></thead><tbody>' + txRows + '</tbody></table>' : '<p class="result-address">No transactions found for this account.</p>') +
      '<div class="result-subtitle">RECENT OPERATIONS</div>' +
      (opRows ? '<table class="data-table"><thead><tr><th>Operation</th><th>Status</th><th>Created</th></tr></thead><tbody>' + opRows + '</tbody></table>' : '<p class="result-address">No operations found.</p>') +
      '<p class="result-address">*Estimate uses a 0.5 XLM base reserve and (2 + subentries) base reserves. Network parameters can change; verify current values before relying on it. Network parameters can change; verify current values before relying on it.</p>' +
      '<a class="result-link" href="https://stellar.expert/explorer/testnet/account/' + encodeURIComponent(publicKey) + '" target="_blank" rel="noreferrer">Open in Stellar Expert ↗</a>';
    results.hidden = false;
    setMessage("Account data loaded from Stellar testnet Horizon.", "success");
  };

  const renderTransaction = async (hash) => {
    const tx = await getJson("/transactions/" + encodeURIComponent(hash));
    const operationsResult = await getJson("/transactions/" + encodeURIComponent(hash) + "/operations?limit=100");
    const operations = operationsResult._embedded?.records || [];
    const operationRows = operations.map((op) => {
      const detail = op.type === "payment" ? (number(op.amount) + " " + (op.asset_type === "native" ? "XLM" : (op.asset_code || "asset"))) :
        op.type === "create_account" ? ("Starting balance: " + number(op.starting_balance) + " XLM") :
        op.type === "change_trust" ? ("Asset: " + (op.asset_code || "unknown")) : "View operation details";
      return '<tr><td>' + escapeHtml((op.type || "operation").replaceAll("_", " ")) + '</td><td>' + escapeHtml(detail) + '</td></tr>';
    }).join("");
    const successful = tx.successful ? "Successful" : "Unsuccessful";
    results.innerHTML = '<div class="result-heading"><h3>Transaction details</h3><span class="result-tag">TESTNET TRANSACTION</span></div>' +
      '<p class="result-address">' + escapeHtml(tx.hash) + '</p>' +
      '<div class="metric-grid">' +
      '<div class="metric"><span>Status</span><strong>' + successful + '</strong></div>' +
      '<div class="metric"><span>Ledger</span><strong>' + escapeHtml(tx.ledger ?? "—") + '</strong></div>' +
      '<div class="metric"><span>Fee charged</span><strong>' + escapeHtml(number(Number(tx.fee_charged) / 10000000, 7)) + ' XLM</strong></div>' +
      '<div class="metric"><span>Operations</span><strong>' + escapeHtml(tx.operation_count ?? operations.length) + '</strong></div>' +
      '<div class="metric"><span>Created</span><strong>' + escapeHtml(date(tx.created_at)) + '</strong></div>' +
      '<div class="metric"><span>Memo</span><strong>' + escapeHtml(tx.memo || "None") + '</strong></div></div>' +
      '<div class="result-subtitle">SOURCE ACCOUNT</div><p class="result-address">' + escapeHtml(tx.source_account || "—") + '</p>' +
      '<div class="result-subtitle">OPERATIONS</div>' +
      (operationRows ? '<table class="data-table"><thead><tr><th>Type</th><th>Details</th></tr></thead><tbody>' + operationRows + '</tbody></table>' : '<p class="result-address">No operations returned.</p>') +
      '<p class="result-address">Network: Stellar testnet · Hashes and account identifiers are public ledger data.</p>' +
      '<a class="result-link" href="https://stellar.expert/explorer/testnet/tx/' + encodeURIComponent(hash) + '" target="_blank" rel="noreferrer">Open in Stellar Expert ↗</a>';
    results.hidden = false;
    setMessage("Transaction data loaded from Stellar testnet Horizon.", "success");
  };

  const switchMode = (mode) => {
    state.mode = mode;
    document.querySelectorAll(".search-tab").forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    const transaction = mode === "transaction";
    label.textContent = transaction ? "Stellar transaction hash" : "Stellar account public key";
    prefix.textContent = transaction ? "#" : "G";
    input.placeholder = transaction ? "Paste a 64-character transaction hash" : "Paste a Stellar testnet public key";
    help.textContent = transaction ? "Transaction hashes are 64 hexadecimal characters." : "Public keys start with G. Never enter a secret key.";
    input.value = "";
    results.hidden = true;
    setMessage(transaction ? "Enter a transaction hash to inspect its ledger details and operations." : "Enter a public key or transaction hash to inspect testnet data.");
    input.focus();
  };

  document.querySelectorAll(".search-tab").forEach((tab) => tab.addEventListener("click", () => switchMode(tab.dataset.mode)));
  document.querySelector("#clear-button").addEventListener("click", () => { input.value = ""; input.focus(); });
  document.querySelector("#sample-button").addEventListener("click", () => {
    switchMode("account");
    input.value = SAMPLE_ACCOUNT;
    form.requestSubmit();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (state.busy) return;
    const value = input.value.trim();
    const valid = state.mode === "account" ? /^G[A-Z2-7]{55}$/.test(value) : /^[a-fA-F0-9]{64}$/.test(value);
    if (!valid) {
      results.hidden = true;
      setMessage(state.mode === "account" ? "That does not look like a Stellar public key. It should start with G and contain 56 characters. Secret keys start with S and are not accepted." : "That does not look like a transaction hash. Enter 64 hexadecimal characters.", "error");
      return;
    }
    results.hidden = true;
    setBusy(true);
    setMessage("Connecting to Stellar testnet Horizon…");
    try {
      if (state.mode === "account") await renderAccount(value);
      else await renderTransaction(value);
    } catch (error) {
      results.hidden = true;
      setMessage(error.message || "Something went wrong. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  });

  const flowStages = [
    {
      kicker: "PREPARE THE ENVELOPE",
      title: "Build the transaction",
      description: "Your app loads the source account sequence number, chooses a fee, sets the network passphrase and adds one or more operations. The result is an unsigned transaction envelope.",
      code: "TransactionBuilder → addOperation() → build()"
    },
    {
      kicker: "AUTHORIZE THE ACTION",
      title: "Sign the envelope",
      description: "The required signer or signers authorize the transaction with their secret keys. Signatures prove authorization; they do not send the transaction to the network.",
      code: "transaction.sign(keypair)"
    },
    {
      kicker: "SEND TO HORIZON",
      title: "Submit the transaction",
      description: "Your app sends the signed envelope to a Horizon server. Horizon forwards it into the Stellar network's transaction processing pipeline.",
      code: "server.submitTransaction(transaction)"
    },
    {
      kicker: "NETWORK CONSENSUS",
      title: "Validate and apply",
      description: "Validators agree on the next ledger. The network checks signatures, sequence numbers, fees, balances and operation rules before applying a valid transaction.",
      code: "Consensus → validation → ledger application"
    },
    {
      kicker: "LEDGER RECORD",
      title: "Confirm the result",
      description: "Once included in a ledger, the transaction has a durable result. Your app can read its hash, ledger number, fee and operations from Horizon.",
      code: "GET /transactions/{hash}"
    }
  ];
  let flowIndex = 0;
  const flowButtons = Array.from(document.querySelectorAll(".flow-step"));
  const flowPrev = document.querySelector("#flow-prev");
  const flowNext = document.querySelector("#flow-next");
  const renderFlow = () => {
    const stage = flowStages[flowIndex];
    if (!stage) return;
    document.querySelector("#flow-number").textContent = String(flowIndex + 1).padStart(2, "0");
    document.querySelector("#flow-kicker").textContent = stage.kicker;
    document.querySelector("#flow-title").textContent = stage.title;
    document.querySelector("#flow-description").textContent = stage.description;
    document.querySelector("#flow-code").textContent = stage.code;
    document.querySelector("#flow-progress").textContent = "STEP " + (flowIndex + 1) + " OF " + flowStages.length;
    flowPrev.disabled = flowIndex === 0;
    flowNext.textContent = flowIndex === flowStages.length - 1 ? "Start again ↺" : "Next step →";
    flowButtons.forEach((button, index) => {
      const active = index === flowIndex;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };
  flowButtons.forEach((button) => button.addEventListener("click", () => {
    flowIndex = Number(button.dataset.step);
    renderFlow();
  }));
  flowPrev.addEventListener("click", () => {
    flowIndex = Math.max(0, flowIndex - 1);
    renderFlow();
  });
  flowNext.addEventListener("click", () => {
    flowIndex = flowIndex === flowStages.length - 1 ? 0 : flowIndex + 1;
    renderFlow();
  });
  renderFlow();
})();