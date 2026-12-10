# Understanding and Inspecting Transaction XDR

XDR means **External Data Representation**. Stellar uses it to serialize protocol data, including transaction envelopes, into a portable binary format. Stellar applications commonly represent that serialized data as a Base64 string.

XDR is an encoding format, not encryption. Anyone with an XDR envelope can inspect its contents. Never put secret keys or private credentials inside a transaction memo or other public transaction data.

## Why XDR matters

A transaction envelope can be passed between application components, wallets and signers. A typical workflow is:

1. Build a transaction.
2. Serialize the unsigned transaction to XDR.
3. Review the envelope and its operations.
4. Send it to an authorized signer or wallet.
5. Collect the required signatures.
6. Submit the signed transaction to the correct network.

Voltmind's Payment Code Builder stops after building and printing unsigned XDR. It does not perform steps 4–6.

## Generate XDR with the JavaScript SDK

The following example creates an unsigned testnet transaction. It uses public account data and does not require a secret key.

```js
import * as StellarSdk from "@stellar/stellar-sdk";

const server = new StellarSdk.Horizon.Server(
  "https://horizon-testnet.stellar.org"
);

const sourcePublicKey = "SOURCE_PUBLIC_KEY";
const destinationPublicKey = "DESTINATION_PUBLIC_KEY";

const sourceAccount = await server.loadAccount(sourcePublicKey);
const fee = await server.fetchBaseFee();

const transaction = new StellarSdk.TransactionBuilder(sourceAccount, {
  fee: String(fee),
  networkPassphrase: StellarSdk.Networks.TESTNET,
})
  .addOperation(
    StellarSdk.Operation.payment({
      destination: destinationPublicKey,
      asset: StellarSdk.Asset.native(),
      amount: "1",
    })
  )
  .setTimeout(180)
  .build();

const unsignedXdr = transaction.toXdr();
console.log(unsignedXdr);
```

Install the SDK with:

```bash
npm install @stellar/stellar-sdk@17.5.0
```

Replace both public-key placeholders with real testnet public keys. The destination account must already exist. This example only builds an unsigned envelope.

## Decode an XDR envelope

The SDK can parse a Base64 XDR envelope back into a transaction object. In SDK v17, use the current `fromXdr` spelling:

```js
import { Networks, TransactionBuilder } from "@stellar/stellar-sdk";

const envelopeXdr = "PASTE_BASE64_XDR_HERE";

const transaction = TransactionBuilder.fromXdr(
  envelopeXdr,
  Networks.TESTNET
);

console.log("Fee:", transaction.fee);
console.log("Memo:", transaction.memo);
console.log("Operations:", transaction.operations.length);
console.log("Source:", transaction.source);
```

Only decode XDR from a source you trust enough to inspect. Decoding does not verify that a transaction is valid, authorized, current, or safe to sign.

## Inspect with Stellar Laboratory

You can also inspect transaction envelopes using [Stellar Laboratory](https://lab.stellar.org). Select the transaction/XDR tools and paste the Base64 envelope into the appropriate decoder. Confirm that the selected network matches the transaction's intended network.

## SDK v17 naming note

The JavaScript SDK v17 standardized several XDR method names:

- Use `transaction.toXdr()` to serialize a transaction.
- Use `TransactionBuilder.fromXdr(xdr, networkPassphrase)` to parse a transaction envelope.
- Use `value.toXdr("base64")` when serializing raw XDR values to Base64.

Older examples may show `toXDR()` and `fromXDR()`. Prefer the current names in new code and consult the [SDK XDR migration guide](https://stellar.github.io/js-stellar-sdk/migration/xdr-migration/).

## Official references

- [Stellar JavaScript SDK](https://stellar.github.io/js-stellar-sdk/)
- [XDR migration guide](https://stellar.github.io/js-stellar-sdk/migration/xdr-migration/)
- [Stellar protocol XDR definitions](https://github.com/stellar/stellar-xdr)
- [Stellar Laboratory](https://lab.stellar.org)
