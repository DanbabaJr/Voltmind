# Using the Voltmind Explorer

Voltmind's explorer reads public **Stellar testnet** data through Horizon. It is read-only: it does not connect a wallet, sign a transaction, or submit a payment.

## Account lookup

1. Open the [Voltmind explorer](../index.html#explorer).
2. Select **Account lookup**.
3. Paste an account public key. Stellar account public keys start with `G` and contain 56 characters.
4. Select **Inspect**.

The account view displays:

- Native XLM and other asset balances.
- Account sequence number and subentry count.
- Signer count.
- An estimated minimum balance.
- Recent transactions and operations.
- A link to the account on Stellar Expert's testnet explorer.

### Transaction history

The first page shows up to six recent transactions. Select **Load more transactions** to request the next page. Voltmind uses the Horizon paging token returned by the previous page; it does not guess transaction offsets.

### Minimum-balance estimate

The displayed estimate uses the traditional base-reserve calculation:

`(2 + subentry count) × base reserve`

The current reserve parameter can change, and sponsorship can affect who carries a reserve. Treat the value as an educational estimate, not a spendable-balance guarantee. Check the current network settings and account details before making a transaction.

## Transaction lookup

1. Select **Transaction lookup**.
2. Paste the transaction hash (64 hexadecimal characters).
3. Select **Inspect**.

The view displays the transaction's success status, ledger, fee, operation count, creation time, memo, source account and operation details. Available operation fields include sender, recipient, asset, amount, trustline limit, offer information, signer settings and sequence changes. Fields vary by operation type and are shown only when Horizon returns them.

## Errors and troubleshooting

- **Invalid identifier:** check that you copied the public key or 64-character hash completely.
- **Not found:** confirm that the record exists on Stellar testnet. Mainnet records will not appear in this testnet explorer.
- **Rate limited:** wait briefly before retrying. The public Horizon service may limit repeated requests.
- **Service unavailable:** try again later. Voltmind makes one bounded retry for selected temporary service errors.
- **Timed out or offline:** check your connection and retry. Requests time out rather than waiting indefinitely.
- **No transactions:** a newly created account may not have any transaction history yet.

## Privacy and safety

Account public keys, transaction hashes, balances and ledger activity are public network data. Do not paste secret keys (which start with `S`), recovery phrases, passwords or API credentials into Voltmind.

## Technical details

- Network: Stellar testnet.
- Data API: [Horizon](https://developers.stellar.org/docs/data/apis/horizon).
- Transaction history: [Transactions for an account](https://developers.stellar.org/docs/data/apis/horizon/api-reference/resources/accounts/transactions).
- External explorer: [Stellar Expert testnet](https://stellar.expert/explorer/testnet).

The browser calls Horizon directly. There is no Voltmind backend or API key in this lookup flow.

## Quick check

**Does Voltmind's explorer ever need your secret key?**

<details>
<summary>Reveal answer</summary>

No. It reads public testnet ledger data. Never enter secret keys or recovery phrases.

</details>
