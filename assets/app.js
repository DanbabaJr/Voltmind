(() => {
  "use strict";

  const HORIZON = "https://horizon-testnet.stellar.org";
  const SAMPLE_ACCOUNT = "GBRTWTVW65NO4AER7W6G5CTVWGZCLQJIKJTAX523Q5GPU6TNJONXOR23";
  const state = { mode: "account", busy: false, requestId: 0, controller: null, accountKey: null, transactionCursor: null, transactionCount: 0, loadingMore: false };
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
  const wait = (milliseconds, signal) => new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, milliseconds);
    if (signal) signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Request cancelled", "AbortError"));
    }, { once: true });
  });

  const getJson = async (path) => {
    const controller = state.controller || new AbortController();
    const signal = controller.signal;
    let attempt = 0;
    while (attempt < 2) {
      let timedOut = false;
      const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 15000);
      try {
        const response = await fetch(HORIZON + path, {
          headers: { Accept: "application/json" },
          signal
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          const error = new Error(data.detail || data.title || "The Horizon service returned an error.");
          error.status = response.status;
          error.retryAfter = response.headers.get("Retry-After");
          if ([429, 502, 503, 504].includes(response.status) && attempt === 0) {
            const retrySeconds = Number(error.retryAfter);
            const delay = Number.isFinite(retrySeconds) && retrySeconds > 0
              ? Math.min(retrySeconds * 1000, 3000)
              : 800;
            attempt += 1;
            await wait(delay, signal);
            continue;
          }
          if (response.status === 404) error.message = "No matching record was found on Stellar testnet. Check the identifier and network.";
          else if (response.status === 400) error.message = "Horizon could not understand this request. Check the identifier and try again.";
          else if (response.status === 429) error.message = "Stellar Horizon is rate-limiting requests. Wait a moment before trying again.";
          else if (response.status >= 500) error.message = "Stellar Horizon is temporarily unavailable. Please try again shortly.";
          throw error;
        }
        return data;
      } catch (error) {
        if (error.name === "AbortError") {
          if (timedOut) throw new Error("The request timed out after 15 seconds. Please try again.");
          throw error;
        }
        if (error instanceof TypeError) throw new Error("Could not reach Stellar Horizon. Check your internet connection and try again.");
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    }
    throw new Error("Stellar Horizon is temporarily unavailable. Please try again shortly.");
  };

  const transactionRow = (tx) => '<tr><td><a class="result-link" href="https://stellar.expert/explorer/testnet/tx/' + encodeURIComponent(tx.hash) + '" target="_blank" rel="noreferrer">' + escapeHtml(shortKey(tx.hash)) + '</a></td><td>' + escapeHtml(date(tx.created_at)) + '</td><td>' + escapeHtml(tx.operation_count ?? "—") + ' ops</td></tr>';

  const loadMoreTransactions = async (button) => {
    if (state.loadingMore || !state.accountKey || !state.transactionCursor) return;
    state.loadingMore = true;
    const paginationController = new AbortController();
    state.controller = paginationController;
    button.disabled = true;
    button.textContent = "Loading…";
    const accountKey = state.accountKey;
    const cursor = state.transactionCursor;
    try {
      const page = await getJson("/accounts/" + encodeURIComponent(accountKey) + "/transactions?order=desc&limit=6&cursor=" + encodeURIComponent(cursor));
      if (accountKey !== state.accountKey) return;
      const records = page._embedded?.records || [];
      const body = document.querySelector("#transaction-rows");
      if (records.length && body) {
        body.insertAdjacentHTML("beforeend", records.map((tx) => transactionRow(tx)).join(""));
        state.transactionCount += records.length;
        state.transactionCursor = records[records.length - 1].paging_token || null;
        document.querySelector("#history-status").textContent = "Showing " + state.transactionCount + " transactions";
      } else {
        state.transactionCursor = null;
      }
      if (!state.transactionCursor || records.length < 6) {
        button.hidden = true;
        document.querySelector("#history-status").textContent = "All available recent transactions loaded";
      } else {
        button.disabled = false;
        button.textContent = "Load more transactions";
      }
    } catch (error) {
      if (accountKey === state.accountKey && error.name !== "AbortError") {
        button.disabled = false;
        button.textContent = "Retry loading transactions";
        setMessage(error.message || "Could not load more transactions.", "error");
      }
    } finally {
      state.loadingMore = false;
      if (state.controller === paginationController) state.controller = null;
    }
  };

  results.addEventListener("click", (event) => {
    const button = event.target.closest("#load-more-transactions");
    if (button) loadMoreTransactions(button);
  });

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
    state.accountKey = publicKey;
    state.transactionCursor = txs.length ? txs[txs.length - 1].paging_token : null;
    state.transactionCount = txs.length;
    const txRows = txs.map((tx) => transactionRow(tx)).join("");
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
      (txRows ? '<table class="data-table"><thead><tr><th>Transaction</th><th>Created</th><th>Operations</th></tr></thead><tbody id="transaction-rows">' + txRows + '</tbody></table><div class="history-controls"><span id="history-status">Showing ' + txs.length + ' transactions</span>' + (state.transactionCursor ? '<button type="button" id="load-more-transactions" class="history-more">Load more transactions</button>' : '') + '</div>' : '<p class="result-address">No transactions found for this account.</p>') +
      '<div class="result-subtitle">RECENT OPERATIONS</div>' +
      (opRows ? '<table class="data-table"><thead><tr><th>Operation</th><th>Status</th><th>Created</th></tr></thead><tbody>' + opRows + '</tbody></table>' : '<p class="result-address">No operations found.</p>') +
      '<p class="result-address">*Estimate uses a 0.5 XLM base reserve and (2 + subentries) base reserves. Network parameters can change; verify current values before relying on it.</p>' +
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
    state.requestId += 1;
    if (state.controller) state.controller.abort();
    state.controller = null;
    state.busy = false;
    setBusy(false);
    state.accountKey = null;
    state.transactionCursor = null;
    state.transactionCount = 0;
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
    const requestId = ++state.requestId;
    if (state.controller) state.controller.abort();
    const requestController = new AbortController();
    state.controller = requestController;
    state.accountKey = null;
    state.transactionCursor = null;
    state.transactionCount = 0;
    setBusy(true);
    setMessage("Connecting to Stellar testnet Horizon…");
    try {
      if (state.mode === "account") await renderAccount(value);
      else await renderTransaction(value);
    } catch (error) {
      if (requestId === state.requestId && error.name !== "AbortError") {
        results.hidden = true;
        setMessage(error.message || "Something went wrong. Please try again.", "error");
      }
    } finally {
      if (requestId === state.requestId) {
        setBusy(false);
        if (state.controller === requestController) state.controller = null;
      }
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

  const quizQuestions = [
    { question: "What is XLM on the Stellar network?", options: ["A programming language", "The native asset", "A type of smart contract", "A Stellar account address"], answer: 1, explanation: "XLM is Stellar's native asset. It is used for network fees and minimum balance requirements, and it can also be transferred between accounts." },
    { question: "Which key is safe to share publicly?", options: ["Secret key", "Recovery phrase", "Public key", "Signing seed"], answer: 2, explanation: "A public key identifies an account and can be shared. Secret keys control signing authority and must remain private." },
    { question: "What does a trustline allow an account to do?", options: ["Hold a non-native asset", "Create a new ledger", "Skip transaction fees", "Change the network passphrase"], answer: 0, explanation: "A trustline records an account's authorization to hold a particular asset issued by another account." },
    { question: "What is the relationship between an operation and a transaction?", options: ["They are identical", "A transaction contains one or more operations", "An operation contains many transactions", "A transaction is only a public key"], answer: 1, explanation: "An operation is one action. A transaction packages one or more operations with sequence information, fees and signatures." }
  ];
  const quizRoot = document.querySelector("#quiz");
  if (quizRoot) {
    let questionIndex = 0;
    let selectedAnswer = null;
    let score = 0;
    let answered = false;
    const questionEl = document.querySelector("#quiz-question");
    const optionsEl = document.querySelector("#quiz-options");
    const feedbackEl = document.querySelector("#quiz-feedback");
    const checkButton = document.querySelector("#quiz-check");
    const hintEl = document.querySelector("#quiz-hint");
    const renderQuestion = () => {
      const item = quizQuestions[questionIndex];
      selectedAnswer = null;
      answered = false;
      document.querySelector("#quiz-count").textContent = "QUESTION " + (questionIndex + 1) + " OF " + quizQuestions.length;
      document.querySelector("#quiz-score").textContent = "SCORE " + score + " / " + quizQuestions.length;
      document.querySelector("#quiz-progress-bar").style.width = (questionIndex / quizQuestions.length * 100) + "%";
      questionEl.textContent = item.question;
      optionsEl.innerHTML = item.options.map((option, index) => '<button type="button" class="quiz-option" data-option="' + index + '">' + String.fromCharCode(65 + index) + '. ' + option + '</button>').join("");
      feedbackEl.hidden = true;
      feedbackEl.textContent = "";
      checkButton.disabled = true;
      checkButton.textContent = "Check answer";
      hintEl.textContent = "Choose one answer to continue.";
    };
    optionsEl.addEventListener("click", (event) => {
      const button = event.target.closest(".quiz-option");
      if (!button || answered) return;
      selectedAnswer = Number(button.dataset.option);
      optionsEl.querySelectorAll(".quiz-option").forEach((option) => {
        option.classList.toggle("selected", option === button);
      });
      checkButton.disabled = false;
    });
    checkButton.addEventListener("click", () => {
      if (answered) {
        if (questionIndex === quizQuestions.length - 1) {
          questionIndex = 0;
          score = 0;
          renderQuestion();
        } else {
          questionIndex += 1;
          renderQuestion();
        }
        return;
      }
      if (selectedAnswer === null) return;
      const item = quizQuestions[questionIndex];
      answered = true;
      const correct = selectedAnswer === item.answer;
      if (correct) score += 1;
      optionsEl.querySelectorAll(".quiz-option").forEach((option) => {
        const optionIndex = Number(option.dataset.option);
        option.disabled = true;
        if (optionIndex === item.answer) option.classList.add("correct");
        else if (optionIndex === selectedAnswer) option.classList.add("incorrect");
      });
      feedbackEl.textContent = (correct ? "Correct. " : "Not quite. ") + item.explanation;
      feedbackEl.className = "quiz-feedback " + (correct ? "correct" : "incorrect");
      feedbackEl.hidden = false;
      document.querySelector("#quiz-score").textContent = "SCORE " + score + " / " + quizQuestions.length;
      document.querySelector("#quiz-progress-bar").style.width = ((questionIndex + 1) / quizQuestions.length * 100) + "%";
      hintEl.textContent = questionIndex === quizQuestions.length - 1 ? "You have reached the end." : "Answer recorded.";
      if (questionIndex === quizQuestions.length - 1) {
        feedbackEl.textContent += " Final result: " + score + " out of " + quizQuestions.length + " correct.";
        checkButton.textContent = "Restart quiz";
      } else {
        checkButton.textContent = "Next question";
      }
    });
    renderQuestion();
  }

  const paymentCodeButton = document.querySelector("#generate-payment-code");
  if (paymentCodeButton) {
    const playgroundMessage = document.querySelector("#playground-message");
    const paymentCode = document.querySelector("#payment-code");
    const output = document.querySelector("#payment-code-output");
    let generatedPaymentCode = "";
    paymentCodeButton.addEventListener("click", () => {
      const source = document.querySelector("#payment-source").value.trim();
      const destination = document.querySelector("#payment-destination").value.trim();
      const amount = document.querySelector("#payment-amount").value.trim();
      const memo = document.querySelector("#payment-memo").value;
      const publicKeyPattern = /^G[A-Z2-7]{55}$/;
      if (!publicKeyPattern.test(source) || !publicKeyPattern.test(destination)) {
        playgroundMessage.textContent = "Enter valid 56-character Stellar public keys for both accounts. Secret keys are not accepted.";
        playgroundMessage.className = "explorer-message error";
        output.hidden = true;
        return;
      }
      if (!/^(?:0|[1-9]\d{0,11})(?:\.\d{1,7})?$/.test(amount) || Number(amount) <= 0) {
        playgroundMessage.textContent = "Enter a positive XLM amount with no more than seven decimal places.";
        playgroundMessage.className = "explorer-message error";
        output.hidden = true;
        return;
      }
      if (new TextEncoder().encode(memo).length > 28) {
        playgroundMessage.textContent = "Stellar text memos must be no more than 28 bytes.";
        playgroundMessage.className = "explorer-message error";
        output.hidden = true;
        return;
      }
      const lines = [
        'import * as StellarSdk from "@stellar/stellar-sdk";',
        "",
        'const server = new StellarSdk.Horizon.Server("https://horizon-testnet.stellar.org");',
        'const sourcePublicKey = ' + JSON.stringify(source) + ';',
        'const destinationPublicKey = ' + JSON.stringify(destination) + ';',
        'const amount = ' + JSON.stringify(amount) + ';',
        "",
        "async function buildUnsignedPayment() {",
        "  // Load the source account sequence and current network fee.",
        "  const sourceAccount = await server.loadAccount(sourcePublicKey);",
        "  const fee = await server.fetchBaseFee();",
        "",
        "  let builder = new StellarSdk.TransactionBuilder(sourceAccount, {",
        "    fee: String(fee),",
        "    networkPassphrase: StellarSdk.Networks.TESTNET,",
        "  }).addOperation(",
        "    StellarSdk.Operation.payment({",
        "      destination: destinationPublicKey,",
        "      asset: StellarSdk.Asset.native(),",
        "      amount,",
        "    })",
        "  );"
      ];
      if (memo) {
        lines.push(
          "",
          "  // Optional transaction memo.",
          "  builder = builder.addMemo(StellarSdk.Memo.text(" + JSON.stringify(memo) + "));"
        );
      }
      lines.push(
        "",
        "  const transaction = builder.setTimeout(180).build();",
        '  console.log("Unsigned transaction XDR:", transaction.toXdr());',
        "  return transaction;",
        "}",
        "",
        "buildUnsignedPayment().catch(console.error);",
        "",
        "// This example builds only. It does not sign or submit the transaction."
      );
      generatedPaymentCode = lines.join("\n");
      paymentCode.textContent = generatedPaymentCode;
      output.hidden = false;
      playgroundMessage.textContent = "Payment code generated locally. No network request was made and no transaction was signed or submitted.";
      playgroundMessage.className = "explorer-message success";
    });
    document.querySelector("#copy-payment-code").addEventListener("click", async (event) => {
      if (!generatedPaymentCode) return;
      const button = event.currentTarget;
      try {
        await navigator.clipboard.writeText(generatedPaymentCode);
        button.textContent = "Copied";
      } catch {
        const temporary = document.createElement("textarea");
        temporary.value = generatedPaymentCode;
        document.body.appendChild(temporary);
        temporary.select();
        const copied = document.execCommand("copy");
        temporary.remove();
        button.textContent = copied ? "Copied" : "Select code to copy";
      }
      setTimeout(() => { button.textContent = "Copy code"; }, 1800);
    });
  }

  const inspectXdrButton = document.querySelector("#inspect-xdr");
  if (inspectXdrButton) {
    const xdrInput = document.querySelector("#xdr-input");
    const xdrMessage = document.querySelector("#xdr-message");
    const xdrResults = document.querySelector("#xdr-results");
    let stellarSdkPromise;
    inspectXdrButton.addEventListener("click", async () => {
      const encoded = xdrInput.value.replace(/\\s+/g, "");
      xdrResults.hidden = true;
      if (!encoded || encoded.length > 100000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
        xdrMessage.textContent = "Paste a valid Base64 transaction envelope (maximum 100 KB).";
        xdrMessage.className = "explorer-message error";
        return;
      }
      inspectXdrButton.disabled = true;
      inspectXdrButton.textContent = "Decoding…";
      xdrMessage.textContent = "Loading the Stellar JavaScript SDK and decoding the envelope…";
      xdrMessage.className = "explorer-message";
      try {
        if (!stellarSdkPromise) {
          stellarSdkPromise = import("https://esm.sh/@stellar/stellar-sdk@17.5.0?bundle").catch((error) => {
            stellarSdkPromise = null;
            throw error;
          });
        }
        const StellarSdk = await stellarSdkPromise;
        const transaction = StellarSdk.TransactionBuilder.fromXdr(encoded, StellarSdk.Networks.TESTNET);
        const displayTransaction = transaction.innerTransaction || transaction;
        const operations = Array.isArray(displayTransaction.operations) ? displayTransaction.operations : [];
        const feeStroops = Number(transaction.fee);
        const feeXlm = Number.isFinite(feeStroops) ? (feeStroops / 10000000).toFixed(7) : "Unknown";
        const memo = displayTransaction.memo;
        const memoValue = memo?.value == null ? "None" : String(memo.value);
        const operationCards = operations.map((operation, index) => {
          const details = [];
          if (operation.destination) details.push("Destination: " + operation.destination);
          if (operation.amount != null) details.push("Amount: " + operation.amount);
          if (operation.asset_type === "native") details.push("Asset: XLM");
          else if (operation.asset_code) details.push("Asset: " + operation.asset_code + (operation.asset_issuer ? " · " + shortKey(operation.asset_issuer) : ""));
          if (operation.starting_balance != null) details.push("Starting balance: " + operation.starting_balance + " XLM");
          return '<div class="xdr-operation"><span>OPERATION ' + (index + 1) + '</span><strong>' + escapeHtml(String(operation.type || "Unknown").replaceAll("_", " ")) + '</strong><p>' + escapeHtml(details.join(" · ") || "No additional summary available for this operation.") + '</p></div>';
        }).join("");
        xdrResults.innerHTML =
          '<div class="xdr-summary-grid">' +
          '<div class="metric"><span>Network context</span><strong>Testnet</strong></div>' +
          '<div class="metric"><span>Fee</span><strong>' + escapeHtml(feeXlm) + ' XLM</strong></div>' +
          '<div class="metric"><span>Memo type</span><strong>' + escapeHtml(memo?.type || "None") + '</strong></div>' +
          '<div class="metric"><span>Operations</span><strong>' + operations.length + '</strong></div>' +
          '</div><div class="result-subtitle">MEMO</div><p class="result-address">' + escapeHtml(memoValue) + '</p>' +
          '<div class="result-subtitle">DECODED OPERATIONS</div>' +
          (operationCards || '<p class="result-address">No operations were found in this envelope.</p>') +
          '<p class="xdr-footnote">Decoded with the testnet network passphrase. This parser does not verify signatures, account sequence freshness, fee sufficiency, or ledger inclusion.</p>';
        xdrResults.hidden = false;
        xdrMessage.textContent = "XDR decoded successfully. Review every field before sending the envelope to a signer.";
        xdrMessage.className = "explorer-message success";
      } catch (error) {
        xdrMessage.textContent = error.message?.includes("Failed to fetch")
          ? "Could not load the Stellar SDK. Check your connection and try again."
          : "Could not decode this envelope for Stellar testnet. Check that it is valid transaction XDR and uses the expected format.";
        xdrMessage.className = "explorer-message error";
      } finally {
        inspectXdrButton.disabled = false;
        inspectXdrButton.innerHTML = 'Inspect XDR <span>↗</span>';
      }
    });
  }

})();