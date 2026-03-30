# Bank Crypto Services - Tatum Integration

A full-stack monorepo demonstrating how a bank integrates with [Tatum](https://tatum.io) to offer cryptocurrency services (BTC, ETH, USDC, USDT) to its customers.

Includes a working demo app (API + Frontend), architecture documentation, security audit, and a technical project proposal.

---

## Quick Start

```bash
# 1. Install all dependencies
npm install

# 2. Configure your Tatum testnet API key
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env and add your TATUM_API_KEY
# Get a free key at: https://dashboard.tatum.io

# 3. Run both API + Frontend together
npm run dev
#   API:      http://localhost:3000
#   Frontend: http://localhost:3001

# 4. Or run the CLI demo (no frontend needed)
npm run demo
```

---

## What This Project Is

A bank wants to let customers buy, hold, send, and receive cryptocurrency through their existing banking app. This project is the **complete technical delivery**:

| Deliverable | Description |
|-------------|-------------|
| **Architecture Document** | Full system design: wallet management, deposits, withdrawals, webhooks, security, compliance |
| **Security Audit Report** | 38 findings (8 critical, 12 high), chained attack scenarios, remediation roadmap |
| **Project Proposal** | Budget ($2.4M), team (12 people), 38-week timeline, risk analysis, go-live strategy |
| **Backend API** | Express.js server integrating with Tatum's REST API for all crypto operations |
| **Frontend** | Next.js app with dashboard, portfolio, send, receive, withdraw, transactions, and admin pages |
| **Shared Types** | TypeScript interfaces shared between frontend and backend |

---

## Project Structure

```
bank-crypto-tatum/
|
|-- package.json                          # Root: npm workspaces + dev scripts
|
|-- packages/
|   |-- shared/                           # Shared TypeScript types
|       |-- src/index.ts                  # Customer, VirtualAccount, Transaction,
|                                         # Portfolio, API request/response types,
|                                         # ChainConfig, currency display helpers
|
|-- apps/
|   |-- api/                              # Express.js backend (port 3000)
|   |   |-- src/
|   |       |-- app.ts                    # Server entry: Express + CORS
|   |       |-- demo.ts                   # Interactive CLI walkthrough
|   |       |-- config/
|   |       |   |-- env.ts                # Environment variables
|   |       |   |-- chains.ts             # Multi-asset chain configuration
|   |       |-- services/
|   |       |   |-- tatum.service.ts      # Tatum REST API wrapper (20+ endpoints)
|   |       |   |-- wallet.service.ts     # Master wallet init, VA creation, addresses
|   |       |   |-- customer.service.ts   # Onboarding, portfolio, transaction history
|   |       |   |-- transfer.service.ts   # Internal transfers + withdrawals
|   |       |   |-- store.ts             # In-memory data store (PostgreSQL in prod)
|   |       |-- routes/
|   |       |   |-- api.routes.ts         # 7 REST API endpoints
|   |       |-- webhooks/
|   |           |-- tatum-handler.ts      # Webhook receiver (HMAC + idempotency)
|   |
|   |-- web/                              # Next.js frontend (port 3001)
|       |-- app/
|       |   |-- layout.tsx                # App shell with sidebar navigation
|       |   |-- page.tsx                  # Redirects to /dashboard
|       |   |-- dashboard/page.tsx        # Asset balance cards + quick actions
|       |   |-- portfolio/page.tsx        # Detailed balances + deposit addresses
|       |   |-- onboard/page.tsx          # Customer onboarding form
|       |   |-- receive/page.tsx          # Deposit address display + copy button
|       |   |-- send/page.tsx             # Internal transfer form (off-chain)
|       |   |-- withdraw/page.tsx         # Withdrawal form + approval tier display
|       |   |-- transactions/page.tsx     # Transaction history with status badges
|       |   |-- admin/page.tsx            # System state: customers, VAs, webhooks
|       |-- components/
|       |   |-- Sidebar.tsx               # Navigation sidebar
|       |   |-- StatusBadge.tsx           # Status indicator component
|       |-- lib/
|           |-- api.ts                    # API client (fetch wrapper)
|           |-- store.ts                  # Client-side session (localStorage)
|
|-- Bank_Tatum_Integration_Architecture.md    # Full architecture document
|-- Security_Audit_Report.md                  # Security audit (38 findings)
|-- Technical_Implementation_Proposal.md      # Project proposal
```

---

## Available Scripts

Run from the project root:

| Command | What It Does |
|---------|-------------|
| `npm run dev` | Start both API (port 3000) and Frontend (port 3001) concurrently |
| `npm run dev:api` | Start only the Express API server |
| `npm run dev:web` | Start only the Next.js frontend |
| `npm run demo` | Run the interactive CLI demo (no frontend needed) |
| `npm run build` | Build all packages (shared, api, web) |

---

## API Endpoints

All endpoints are served from `http://localhost:3000/api`.

### Customer Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/customers/onboard` | Create crypto wallets for a bank customer |
| `GET` | `/api/customers/:id/portfolio` | Get all balances (BTC, ETH, USDC, USDT) |
| `GET` | `/api/customers/:id/transactions` | Get transaction history |
| `GET` | `/api/customers/:id/deposit-address/:currency` | Get deposit address for a currency |

### Transfer Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/transfers` | Internal off-chain transfer (instant, free) |
| `POST` | `/api/withdrawals` | Withdraw to external blockchain address |

### Admin

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/state` | View all system state (customers, VAs, txs, webhooks) |

### Webhook Receivers

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/webhooks/tatum/deposit` | Incoming deposit notification |
| `POST` | `/api/webhooks/tatum/pending` | Pending transaction notification |
| `POST` | `/api/webhooks/tatum/kms` | KMS signing completion/failure |
| `POST` | `/api/webhooks/tatum/balance-alert` | Hot wallet rebalancing trigger |

---

## Frontend Pages

Open `http://localhost:3001` in your browser.

| Page | Route | Description |
|------|-------|-------------|
| **Dashboard** | `/dashboard` | Overview with asset balance cards (BTC, ETH, USDC, USDT) and quick action links |
| **Portfolio** | `/portfolio` | Detailed per-asset view with balances and deposit addresses |
| **Onboard** | `/onboard` | Form to create a new customer with 4 crypto wallets. Enter any Bank Customer ID (e.g., `ALICE_001`) |
| **Receive** | `/receive` | Select a currency, see your deposit address, and copy it. Shows how USDC/USDT share the ETH address |
| **Send** | `/send` | Internal transfer form. Send crypto to another bank customer instantly with zero fees (off-chain) |
| **Withdraw** | `/withdraw` | Send crypto to an external blockchain address. Shows real-time approval tier based on amount |
| **History** | `/transactions` | Transaction list with type labels (deposit/withdrawal/send/receive), amounts, and status badges |
| **Admin** | `/admin` | Full system view: all customers, Virtual Accounts, deposit addresses, transactions, master wallets, webhook events. Switch between customers |

---

## How It Works

### Customer Onboarding

```
Bank Customer "ALICE_001"
  |
  |--> KYC check (bank's existing system)
  |--> Generate pseudonymous ID (SHA-256 hash, never send real name to Tatum)
  |--> Create 4 Virtual Accounts:
  |      BTC VA  (using BTC master xpub)
  |      ETH VA  (using ETH master xpub)
  |      USDC VA (using ETH master xpub -- same chain!)
  |      USDT VA (using ETH master xpub -- same chain!)
  |--> Generate deposit addresses:
  |      BTC:  unique Bitcoin address
  |      ETH/USDC/USDT:  single shared Ethereum address
  |--> Subscribe to deposit webhooks
```

### Multi-Asset Architecture

```
BITCOIN CHAIN                          ETHEREUM CHAIN
  BTC master xpub                        ETH master xpub
    |-- Alice BTC address                  |-- Alice ETH address
    |-- Bob BTC address                    |     (also receives USDC + USDT)
    |-- Master Exchange Wallet             |-- Bob ETH address
    |-- Cold Storage                       |     (also receives USDC + USDT)
                                           |-- Master Exchange Wallet
                                           |     (holds ETH + USDC + USDT)
                                           |-- Cold Storage

ERC-20 tokens (USDC, USDT) share the same Ethereum address.
Tatum identifies the token by its smart contract address in the transaction.
```

### Internal Transfers (Off-Chain)

```
Alice sends 0.5 ETH to Bob
  |
  |--> Bank calls: POST /v3/ledger/transaction
  |      { senderAccountId: alice_eth_va, recipientAccountId: bob_eth_va, amount: "0.5" }
  |--> Tatum debits Alice's VA, credits Bob's VA (atomic)
  |--> No blockchain transaction. No fees. No confirmation wait.
  |--> Settles in < 1 second.
```

### External Deposits (On-Chain)

```
External wallet sends BTC to Alice's deposit address
  |
  |--> Bitcoin network confirms (6 blocks)
  |--> Tatum detects deposit, credits Alice's VA
  |--> Tatum sends webhook: POST /api/webhooks/tatum/deposit
  |--> Bank screens sender address (sanctions/AML)
  |--> Bank records transaction, notifies Alice
```

### Withdrawals (On-Chain)

```
Bob withdraws 0.1 BTC to external address
  |
  |--> Bank validates: MFA, address whitelist, balance check
  |--> Compliance: screen destination address, check amount tier
  |--> Approval tier:
  |      < $10K    = Auto-approve
  |      < $100K   = 1 human approval
  |      < $1M     = 2-of-3 multi-sig
  |      > $1M     = 3-of-5 multi-sig + 24hr delay
  |--> Bank writes Authorization Record (tamper-evident)
  |--> KMS daemon verifies against Authorization Ledger
  |--> HSM signs transaction (private keys never leave HSM)
  |--> Broadcast to Bitcoin network
  |--> Webhook confirms completion
```

---

## Testing with Real Testnet Crypto

1. Start the app: `npm run dev`
2. Open `http://localhost:3001/onboard` and create a customer
3. Go to the **Receive** page and copy a deposit address
4. Send testnet crypto using a faucet:
   - BTC: https://tatum.io/faucets/bitcoin
   - ETH: https://tatum.io/faucets/sepolia
5. To see webhooks arrive in real-time:
   - Install [ngrok](https://ngrok.com): `ngrok http 3000`
   - Update `WEBHOOK_BASE_URL` in `apps/api/.env` to your ngrok URL
   - Restart the API server
6. Watch the deposit appear on the **Dashboard** and **History** pages

---

## Environment Variables

Create `apps/api/.env` from the example:

```bash
cp apps/api/.env.example apps/api/.env
```

| Variable | Required | Description |
|----------|----------|-------------|
| `TATUM_API_KEY` | Yes | Your Tatum testnet API key (get from https://dashboard.tatum.io) |
| `PORT` | No | API server port (default: 3000) |
| `WEBHOOK_BASE_URL` | No | Webhook URL for Tatum to call (use ngrok for local dev) |
| `WEBHOOK_HMAC_SECRET` | No | Secret for webhook HMAC verification |
| `DEMO_MODE` | No | Set to `true` for in-memory store (default) |



## Production vs Demo

| Aspect | This Demo | Production |
|--------|-----------|------------|
| Key storage | In-memory (mnemonic in variable) | FIPS 140-2 Level 3 HSM (non-extractable) |
| Signing | Mnemonic passed in API call | KMS daemon + HSM (signatureId) |
| Database | In-memory Map | PostgreSQL + Redis |
| Auth | None (localStorage session) | OAuth 2.0 + MFA + JWT |
| API security | Single API key | Segregated read/write/admin keys + IP allowlist + cert pinning |
| Webhooks | Basic HMAC | HMAC + timestamp + nonce + IP whitelist + DDoS mitigation |
| Compliance | Skipped | Sanctions screening (Chainalysis) + Travel Rule (Notabene) |
| Confirmations | Tatum defaults | BTC: 6, ETH: final finality, tiered by amount |
| Withdrawals | Auto-processed | Multi-sig + tiered approvals + 24hr delay for large amounts |
| Network | Single process | Zero-trust service mesh + micro-segmented subnets |
| Monitoring | Console logs | Prometheus + Grafana + ELK + PagerDuty |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Monorepo** | npm workspaces |
| **Backend** | Node.js 20, TypeScript, Express.js |
| **Frontend** | Next.js 16, React 19, Tailwind CSS 4 |
| **Blockchain** | Tatum SDK v4 (`@tatumio/tatum`) |
| **Shared Types** | TypeScript interfaces (`@bank-crypto/shared`) |
| **Testnets** | Bitcoin Testnet, Ethereum Sepolia |

---

## Supported Cryptocurrencies

| Currency | Chain | Type | How Addresses Work |
|----------|-------|------|-------------------|
| **BTC** | Bitcoin | Native (UTXO) | Unique address per customer |
| **ETH** | Ethereum | Native (EVM) | Unique address per customer |
| **USDC** | Ethereum | ERC-20 token | Shares the ETH address |
| **USDT** | Ethereum | ERC-20 token | Shares the ETH address |

More chains (Solana, Polygon, Tron) can be added by extending `packages/shared/src/index.ts` and `apps/api/src/config/chains.ts`.

---

## License

Proprietary - Bank Internal Use Only
