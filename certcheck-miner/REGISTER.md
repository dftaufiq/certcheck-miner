# CertCheck — Registration Runbook (Ethereum Sepolia testnet)

All steps are testnet-only. The miner wallet is a THROWAWAY wallet created for
this project (docs explicitly recommend a throwaway key). No mainnet funds, no
personal wallet of Dias is involved.

## Constants (verified from official docs, 26 Nov 2026)

- Node: `https://devnode.telegraphprotocol.com`
- Diamond (miner registry, NEW since 17 Nov 2026):
  `0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b`
  (the old address `0x3624EB...` is RETIRED — never register there)
- Test USDC: `0xcc194e1a843B658526D0D5C431f670028582Ae17`
- RPC: `https://ethereum-sepolia-rpc.publicnode.com`
- Bond: 1 test USDC for the first intent (refundable, 2-day withdrawal delay)
- minPriceUsdc: 10000 (= $0.01, the minimum)

## 0. Prereqs

- Foundry (`cast`) installed: https://getfoundry.sh
- Server running at a PUBLIC https URL (Cloudflare Tunnel or a deploy).
  Test from outside: `curl https://<public-host>/health`

## 1. Throwaway wallet + funds

```bash
cast wallet new            # save the key in a local .env (chmod 600), NEVER commit it
export KEY=0x<throwaway-private-key>
export ADDR=$(cast wallet address --private-key $KEY)
```

- Get Sepolia ETH (gas) from a public faucet (most need sign-in/captcha;
  ~0.01 ETH is plenty). START THIS EARLY — it is the flakiest step.
- Mint test USDC (permissionless — anyone can mint):

```bash
cast send 0xcc194e1a843B658526D0D5C431f670028582Ae17 "mint(address,uint256)" $ADDR 10000000 \
  --rpc-url https://ethereum-sepolia-rpc.publicnode.com --private-key $KEY
cast call 0xcc194e1a843B658526D0D5C431f670028582Ae17 "balanceOf(address)(uint256)" $ADDR \
  --rpc-url https://ethereum-sepolia-rpc.publicnode.com   # expect 10000000
```

## 2. Finalize + host the YAML

- Put the REAL public base_url in `miner.yaml`; re-check id/slug still free
  (see header comment in miner.yaml).
- Validate the YAML in the web UI first: https://anjoman.ai/dashboard/earn
  (paste YAML -> sandbox tests every endpoint against the live server).
- Host the final YAML at a stable public URL (GitHub raw of the public repo,
  or let the dashboard pin it to IPFS).
- Compute the hash of the FINAL file (any later edit invalidates it):

```bash
sha256sum miner.yaml   # -> YAML_HASH (0x-prefixed for cast)
```

## 3. Approve bond + register

```bash
export DIAMOND=0x72a70e949362670Bf8bceAd24eFC5b8f950aa08b
export RPC=https://ethereum-sepolia-rpc.publicnode.com

cast send 0xcc194e1a843B658526D0D5C431f670028582Ae17 "approve(address,uint256)" $DIAMOND 1000000 \
  --rpc-url $RPC --private-key $KEY

# NOTE: confirm the exact registerMiner signature in the docs at execution
# time (Miner Registration page). Parameter order per docs:
# registerMiner(yamlUrl, yamlHash, feeAddress, minPriceUsdc, supportedIntents)
cast send $DIAMOND "registerMiner(string,bytes32,address,uint256,string[])" \
  "https://<hosted-yaml-url>" 0x<YAML_HASH> $ADDR 10000 '["SSL_VERIFICATION_CERT"]' \
  --rpc-url $RPC --private-key $KEY
```

Alternative: skip cast entirely and register from the dashboard Earn page
(connect the throwaway wallet in a browser, paste YAML, it pins + registers).

## 4. Verify activation (~10–15 min)

```bash
curl -s "https://devnode.telegraphprotocol.com/api/miners" | jq '.[] | select(.slug=="certcheck-id")'
curl -s "https://devnode.telegraphprotocol.com/api/miners/<registrationId>"
# status must become "active". If "rejected": fix and use updateMiner
# (do NOT register again).
```

## 5. Paid-ask evidence (for the hackathon submission)

WARNING: the x402 rail on Base Sepolia has been broken since 17 Nov 2026
(bounties issue #214, settlement timeouts). Use the escrow scheme / Ethereum
Sepolia rail / Anjoman API key instead. Buy a few asks against our own miner:

```bash
curl -X POST https://devnode.telegraphprotocol.com/engine/v1/ask/7312077 \
  -H "Content-Type: application/json" \
  -d '{"intent":"SSL_VERIFICATION_CERT","params":{"host":"google.com"},"max_budget_usdc":260000}'
# unpaid -> 402 challenge listing "exact" (x402) and "escrow"; pay via escrow,
# retry the same request, save the receipt + verify:
curl -s https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>
```

Save for the submission: registration ID, node status screenshot, ask
receipts, signal hashes, local test output.
