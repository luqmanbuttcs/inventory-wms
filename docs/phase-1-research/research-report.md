# Phase 1 — Research & Product Understanding

**Project:** Inventory & Warehouse Management System (IWMS), multi-tenant SaaS
**Phase:** 1 of N — Research & Product Understanding (no code in this phase)
**Target market:** Pakistan (small and mid-size businesses)
**Date of research:** 11 December 2026
**Method:** Official vendor websites, pricing pages and help documentation were read directly for each platform. Market figures come from published analyst reports. Where an official source did not state something, the report says **"Not stated"** instead of guessing.

> **Note on prices:** All prices were read from the vendors' own pricing pages on 11 Dec 2026. Vendors change prices often and show different figures by region, so treat them as a snapshot, not a quotation.

---

## Table of Contents

1. [Introduction to the Market](#1-introduction-to-the-inventory--warehouse-management-software-market)
2. [Zoho Inventory](#2-overview-of-zoho-inventory)
3. [inFlow Inventory](#3-overview-of-inflow-inventory)
4. [Odoo Inventory](#4-overview-of-odoo-inventory)
5. [Cin7](#5-overview-of-cin7)
6. [Fishbowl](#6-overview-of-fishbowl)
7. [Competitor Comparison Table](#7-competitor-comparison-table)
8. [The Three Product Questions](#8-the-three-main-product-questions)
9. [Market Gaps & Opportunities](#9-market-gaps--opportunities)
10. [Value Proposition](#10-proposed-product-value-proposition)
11. [Differentiation Suggestions](#11-suggestions-for-improving-and-differentiating-our-product)
12. [Sources](#12-sources-and-reference-links)

---

## 1. Introduction to the Inventory & Warehouse Management Software Market

### 1.1 What this software category is

Every business that **holds stock** has to answer the same questions every day: *What do we have? Where is it? What is it worth? What must we buy? What must we ship?* Software in this category answers those questions. It sits in two overlapping layers:

| Layer | Core question | Typical functions |
|---|---|---|
| **Inventory Management (IMS)** | *How much stock do we have and what is it worth?* | Products, variants, units, stock levels per location, reorder points, purchasing, sales orders, costing (FIFO / average), valuation reports |
| **Warehouse Management (WMS)** | *Where exactly is it and how do we move it efficiently?* | Bins and locations, receiving, put-away, picking (single / batch / wave), packing, shipping, cycle counts, barcode tasks on handheld devices |

Small and mid-size businesses (SMBs) usually need **both layers in one product**: they cannot afford an enterprise WMS plus a separate ERP, but spreadsheets stop working once they have more than a few hundred SKUs, more than one location, or more than a few staff touching stock.

### 1.2 Market size and growth

Analyst estimates differ because each firm defines the market differently (software only vs. services included), but they agree on direction:

| Segment | 2025 size (estimate) | Growth | Source |
|---|---|---|---|
| Inventory management software | ≈ USD 2.5 – 3.7 billion | ≈ 6 – 9 % CAGR | Mordor Intelligence (USD 3.17 bn, 8.45 % CAGR 2026-31); Grand View Research (USD 3.7 bn, 8.9 % CAGR 2026-33); Virtue Market Research (6.4 % CAGR to 2030) |
| Warehouse management systems (WMS) | ≈ USD 3.9 – 4.9 billion | ≈ 12 – 17 % CAGR | MarketsandMarkets (USD 4.57 bn, ~17 % CAGR to 2030); Fortune Business Insights (USD 3.88 bn, 11.7 % CAGR); Meticulous Research (USD 4.90 bn) |
| Cloud share of WMS | ≈ 55 % in 2025, rising | ≈ 19 % CAGR for cloud | Mordor Intelligence; Fortune Business Insights expects ≈ 62 % cloud share in 2026 |

**Takeaways for our product:**
- The WMS side is growing roughly **twice as fast** as plain inventory software: warehouse execution (scanning, picking, bins) is where demand is heading.
- **Cloud is now the default** for new deployments. Expert Market Research specifically notes cloud growing quickly among **SMEs and regional logistics operators** because of low upfront cost and easy implementation. That is exactly our target.

### 1.3 Main trends observed during the research

1. **AI assistants and agents.** Every one of the five vendors now advertises AI: Zoho (Zia, MCP server), inFlow (AI Report Assistant, MCP), Odoo (AI demand forecasting, "Agentic AI"), Cin7 (ForesightAI forecasting, document recognition), Fishbowl ("Coralie" AI operations assistant). AI is becoming table stakes, mostly for **forecasting, reporting questions and document entry**.
2. **Phone-based scanning replaces dedicated hardware.** Vendors push "scan on any phone" apps, with rugged scanners as an optional upsell.
3. **B2B portals** (customers ordering online at their own prices) are sold as paid add-ons almost everywhere.
4. **Feature-gating by plan.** Batch/serial tracking, bins, stock counts and portals are usually locked behind higher tiers. This is a major pain point for small businesses (see §9).
5. **Accounting is usually outside.** Most SMB tools (inFlow, Cin7, Fishbowl, and Zoho via Zoho Books) push data to QuickBooks or Xero instead of handling receivables and payables themselves. Odoo is the exception because it is a full ERP.

### 1.4 Our target market: Pakistan

| Factor | What the research shows | What it means for our product |
|---|---|---|
| **Size of the SME base** | Estimates range from 3.2 to 5.2 million SMEs, contributing about 40 % of GDP and about 78 % of employment (SMEDA figures reported by Express Tribune and Dawn; a new National SME Survey by SMEDA and PBS is under way) | A very large pool of stock-holding businesses (traders, wholesalers, distributors, manufacturers), most still on registers, Excel or basic accounting software |
| **Sales tax** | Standard sales tax rate is **18 %**, with an **additional 4 %** on supplies to unregistered persons (FBR 2025-26 framework as reported) | Tax must be calculated per line, per customer type (registered vs. unregistered), with rates configurable as budgets change every year |
| **FBR e-invoicing (Digital Invoicing)** | **Mandatory for all sales-tax-registered persons** (S.R.O. 709(I)/2025, phased in through later S.R.O.s during 2025). Invoices must be sent to FBR through **PRAL (free) or a licensed integrator**; missed deadlines carry penalties under section 33 of the Sales Tax Act (FBR FAQ) | **A must-have, not a nice-to-have.** Any registered wholesaler/distributor/manufacturer needs invoices reported to FBR. Our sales invoices must be FBR-integrated (via PRAL API or a licensed integrator) and store the FBR invoice number/QR |
| **FBR POS integration for retailers** | Tier-1 retailers must integrate outlets with FBR for real-time sales reporting; roughly 13,000 outlets were integrated per FBR's list up to 31 Mar 2026, and rules also require digital-payment options (card/QR) at sale points | Multi-store retail customers will need FBR POS integration. This can be a **later phase** (POS module), but the data model should allow for it |
| **Digital payments** | State Bank's **Raast P2M** had over 2.6 million merchants onboarded by Mar 2026; JazzCash reports about 1.9 million Raast-QR merchants; **JazzCash and Easypaisa** wallets remain dominant | Record payments by **cash, bank transfer, cheque, Raast, JazzCash, Easypaisa**; later, show a Raast QR on invoices for collection |
| **Couriers & COD** | E-commerce sellers rely on **TCS, Leopards, PostEx, Trax, M&P** (and others) with **cash on delivery**; existing plugins handle booking, labels, tracking and **COD reconciliation per shipment** | For sellers who ship to consumers: courier booking/tracking and **COD reconciliation** (courier owes us money) are valuable integrations, which none of the five global tools offer for Pakistan |
| **Business practices** | Wholesale trade runs heavily on **customer credit (udhaar / khata)**, cheques with future dates, and running balances (not observed in vendor docs; common market knowledge, to be validated in interviews) | Customer ledgers, credit limits, aging, post-dated cheque tracking and balance reminders (WhatsApp/SMS) are core features, not extras |
| **Language** | Staff often more comfortable in **Urdu**; local competitors advertise Urdu interfaces and Urdu support | UI should support **English + Urdu (RTL)**, at least for warehouse-staff mobile screens |
| **Price sensitivity** | Local SMB software is priced in rupees; e.g. HysabOne advertises plans **from PKR 3,499/month** (vendor site). Global tools cost USD 29 to 1,199/month (§2-§6) | Our plans must be priced in **PKR**, far below Cin7/inFlow/Fishbowl, with a free trial |

**Local competition.** Pakistan already has local accounting/ERP products for SMEs (e.g. HysabOne, Moneypex for distributors, AmalERP, Splendid Accounts, Tejarify for cash-and-carry). From their own marketing pages they focus mostly on **accounting, POS and FBR compliance**; we did not find evidence of strong **warehouse execution** (bins, put-away, barcode picking, cycle counts) or supplier portals. That is the space our product can own. *(These are vendor claims only; no independent reviews were found. A deeper review of local competitors is recommended.)*

---

## 2. Overview of Zoho Inventory

**Website:** https://www.zoho.com/inventory/ · **Vendor:** Zoho Corporation (India)
**Positioning:** Low-cost, cloud inventory and order management for small businesses, tightly connected to the wider Zoho suite (Books, CRM, Analytics).

### 2.1 Target businesses and users
- Industries named on the site: **retail, e-commerce, manufacturing, dropshipping**. Use cases: inventory control, warehouse management, multichannel selling, order fulfillment.
- Clearly SMB-oriented (free plan, low entry price). Explicit company-size targeting: *Not stated*.
- **Roles** (help docs): *Super Admin* (one per organization, the creator), *Admin* (full access), *Staff* (configurable permissions) and **custom roles** under Settings › Roles.

### 2.2 Features and modules
| Area | What Zoho Inventory offers |
|---|---|
| **Products** | Items, item groups/variants, composite items (kits/assemblies), **UoM conversion** (Premium+), **serial and batch tracking with expiry dates** (Professional+) |
| **Warehouses** | Multi-location (2 to 10 locations by plan), **bin locations** (2,000 to 5,000 bins per location on Premium/Enterprise), **transfer orders** with "In Transit" status and optional approval (needs ≥ 2 warehouses), inventory adjustments, **stock counting** (Premium+), reorder points with notifications |
| **Purchasing** | Purchase orders, purchase receives, bills, vendor payments, vendor price lists, **vendor portal** (Professional+), dropshipment and backorders |
| **Sales & fulfillment** | Sales orders, invoices, sales returns and credits, **picklists** (optional module, needs multi-warehouse), packages and packing slips, live shipping rates and labels (UPS, USPS, FedEx, DHL, Aramex, Canada Post, Easyship), AfterShip tracking |
| **Costing** | **FIFO or Weighted Average (moving average)**, assigned per item (Inventory Valuation report help page) |
| **Barcode / mobile** | Barcode scanning; barcode generation (Premium+); iOS, Android and Windows apps; RFID mentioned on homepage |
| **Portals** | **Customer portal** (Standard+), **vendor portal** (Professional+) |
| **Reports** | Inventory, sales and purchase reports, valuation reports; **Zoho Analytics** on Enterprise |
| **Integrations** | Shopify, Amazon, eBay, Etsy, WooCommerce; Zoho Books, Xero, QuickBooks Online; Zoho CRM, Salesforce; Stripe, PayPal; EDI (SPS Commerce and others); REST API, webhooks, Deluge scripting |
| **AI** | "Ask Zia" plain-language questions, invoice-risk insights, writing assistant, workflow ("Blueprint") generator, **MCP server** for AI agents |

### 2.3 Pricing (per organization / month, billed annually, USD)
| Plan | Price | Orders / month | Users | Locations | Notable unlocks |
|---|---|---|---|---|---|
| Free | $0 | 50 | 1 | 2 | Composite items, dropship, backorders |
| Standard | $29 | 500 | 2 | 2 | Customer portal |
| Professional | $79 | 3,000 | 2 | 4 | Serial & batch tracking, vendor portal |
| Premium | $129 | 7,500 | 2 | 6 | Bins, UoM conversion, stock counting, barcode generation, profit margin |
| Enterprise | $249 | 15,000 | 7 | 10 | Zoho Analytics, multi-currency per contact |

Add-ons: extra user $7.5/month, +500 orders $7.5/month, extra location $10/month, "advanced warehousing" ≈ $124/month. 14-day free trial.

### 2.4 Dashboard
The official pages show a web dashboard in screenshots, but do not describe its widgets in text. **Not verified:** to be documented hands-on from the free trial (see open items).

### 2.5 Strengths and limitations
- ✅ Very low entry price, a real free plan, strong integration with Zoho Books/CRM, many marketplace connectors, both customer **and** vendor portals.
- ⚠️ **Only 2 users** on every plan below Enterprise, which is a real problem for warehouses with several staff.
- ⚠️ Key warehouse features (bins, stock counts, batch/serial) are **locked to higher plans**.
- ⚠️ Accounting (payables/receivables) depends on also buying Zoho Books.

---

## 3. Overview of inFlow Inventory

**Website:** https://www.inflowinventory.com/ · **Vendor:** Archon Systems (Toronto, Canada)
**Positioning:** Easy-to-use inventory and order management for small product businesses "from solo entrepreneurs to teams of 50", with strong barcode hardware and B2B ordering.

### 3.1 Target businesses and users
- Wholesale, distribution, field service, asset tracking, HVAC, solar installers; manufacturing via a separate **inFlow Manufacturing** product; internal supplies via **inFlow Stockroom**.
- Claims 50,000+ businesses in 90+ countries; GDPR and SOC 2.
- **Roles:** per-user **access rights** (which areas a user may view or edit), restriction **by location and by sales rep** (higher tiers), **PO approval limits**, 2FA, SSO on the top plan. No fixed named role list is published.

### 3.2 Features and modules
| Area | What inFlow offers |
|---|---|
| **Products** | SKUs, multi-level categories, photos, units of measure, dimensions/weight, **serial numbers, lot numbers and expiry dates** (add-ons on lower plans). Product variants: *Not stated* on the pages read |
| **Warehouses** | Locations and **sublocations** (bin-style), stock transfers with transit status, **stock counts**, adjustments, low-stock alerts, recommended reorder points, one-click PO generation |
| **Purchasing** | Purchase orders, RFQs, **purchase approvals with limits**, vendor price tracking, multiple ship-to addresses, dropshipping, scan-to-receive, returns, batch vendor payments |
| **Sales & fulfillment** | Quotes → orders → invoices, back orders, triage by available stock, **pick lists**, assign orders to teammates, default picking locations, pick/pack/ship, carrier rate comparison and labels (ShipStation, EasyPost), partial shipments, online payments (US/CA) |
| **Costing** | **User-selectable for the whole company:** moving average (default), FIFO, LIFO or manual (support article on costing methods) |
| **Barcode / mobile** | Generate and print barcodes/QR codes, custom label designer, Android and iPhone apps; sells an **IP65 rugged smartphone scanner** and a portable label printer |
| **Portals** | **Showroom**, a public catalog or private **B2B portal** with custom domain and abandoned-cart emails (add-on on lower plans). Supplier portal: *Not stated* |
| **Reports** | Inventory, sales, purchasing and manufacturing reports, customizable dashboard, **AI Report Assistant** |
| **Integrations** | Shopify, Amazon, WooCommerce, Squarespace; QuickBooks Online, Xero; Square; Zapier; API and **MCP**; "95+ integrations" |

### 3.3 Pricing (per month, billed annually, USD)
| Plan | Price | Users | Locations | Notes |
|---|---|---|---|---|
| Lite | $99 | 2 | 1 | No access rights; lot, serial and Showroom are add-ons |
| Core | $299 | 5 | 5 | Access rights; lot/serial add-ons |
| Pro | $499 | 10 | Unlimited | Advanced access controls, Showroom and API included |
| Max | $699 | 20 | Unlimited | Everything included, SSO |

All plans: unlimited products, sales and purchases. **One-time onboarding package ($499) required on most plans.** Manufacturing plans run $169 to $859/month. 14-day free trial.

### 3.4 Strengths and limitations
- ✅ Unlimited transactions on every plan, real costing-method choice, B2B portal, approval workflow, bundled scanning hardware.
- ⚠️ **Expensive for small teams** ($99 minimum for 2 users and 1 location, plus onboarding fee).
- ⚠️ Lot/serial tracking costs extra below the top plan.
- ⚠️ No supplier portal found; accounting is pushed to QuickBooks/Xero.

---

## 4. Overview of Odoo Inventory

**Website:** https://www.odoo.com/app/inventory · **Vendor:** Odoo S.A. (Belgium)
**Positioning:** One module of a **full open-source ERP suite**. The most technically complete warehouse engine of the five, connected natively to Purchase, Sales, Manufacturing, Accounting, Quality and more.

### 4.1 Target businesses and users
- All sizes: micro (1-5 employees) to large (250+). Small companies usually self-implement; companies over 50 employees typically use an Odoo partner.
- **Roles:** role-based **to-do dashboards** for receiving, picking, packing, fulfillment, purchasing and quality. Users get access rights per app (user / administrator). **Portal users (customers and suppliers) are free.**

### 4.2 Features and modules
| Area | What Odoo Inventory offers |
|---|---|
| **Products** | Storable / consumable / service types, **product variants** with per-variant stock, **automatic UoM conversion** (e.g. buy in tons, sell in kg), packagings, **lots and serial numbers with expiry dates**, full upstream/downstream traceability report |
| **Warehouses** | Multi-warehouse and multi-company, hierarchical **locations** (aisles, shelves, racks), **putaway rules** by storage category, **removal strategies (FIFO, LIFO, FEFO, closest location, least packages)**, routes with push/pull rules, **1-, 2- or 3-step receipts and deliveries**, cross-dock, drop-ship, **scheduled recurring cycle counts**, scrap management, stock aging |
| **Purchasing** | Reordering rules (min/max), make-to-order, automatic RFQs from forecasts, vendor pricelists with lead times, blanket orders, **vendor bill matching against POs** (quantity/price discrepancies), landed costs |
| **Sales & fulfillment** | Delivery orders from sales orders, reservation strategies, **single, batch, cluster and wave picking**, packing with package barcodes, carrier labels (FedEx, DHL, UPS, USPS, Sendcloud, EasyPost, Shiprocket and others), returns with predefined routes |
| **Costing** | **Standard price, Average cost (AVCO) and FIFO** per product category; **periodic or perpetual (real-time) valuation** posting directly to accounting; landed costs |
| **Barcode / mobile** | **Barcode app** for receipts, pickings and counts; GS1, EAN-13/14, QR; **works offline**. Dedicated mobile app: *Not stated* on the inventory pages read |
| **Portals** | **Customer portal** (orders, payments, delivery status, returns). Vendor portal: *Not stated* on inventory pages |
| **Reports** | Forecast report with out-of-stock dates, stock aging, moves history, valuation dashboard, replenishment report, traceability report, audit trail |
| **AI** | AI-driven demand forecasting; "Agentic AI" on the Custom plan; AI bill scanning (paid credits) |

### 4.3 Pricing (as displayed in CAD on 11 Dec 2026)
| Plan | Price (per user / month) | Notes |
|---|---|---|
| One App Free | 0 | One app only (e.g. Inventory), unlimited users, Odoo Online hosting |
| Standard | ≈ CAD 44 yearly / CAD 55 monthly; first-year promo shown as CAD 35.20 | All apps, Odoo Online only |
| Custom | ≈ CAD 73 yearly / CAD 91.90 monthly; first-year promo shown as CAD 57.90 | All apps, any hosting, Studio, API, multi-company |

The pricing page would not show USD and does not clearly label which figure is monthly and which yearly, so the mapping above is an interpretation. **Implementation services are extra.** The **Community edition is free and open source** (self-hosted).

### 4.4 Strengths and limitations
- ✅ Deepest warehouse logic (routes, putaway, wave picking, removal strategies), real accounting integration, free open-source core, free portal users.
- ⚠️ **Complexity:** configuration (routes, locations, valuation) needs expert knowledge; mid-size companies are pointed to paid partners.
- ⚠️ Per-user pricing gets expensive with many warehouse staff.
- ⚠️ The UI is general-purpose ERP, not designed around a warehouse worker holding a phone.

---

## 5. Overview of Cin7

**Website:** https://www.cin7.com/ · **Vendor:** Cin7 (New Zealand)
**Positioning:** Connected inventory platform for **product brands that sell through many channels** (e-commerce, wholesale/B2B, retail POS, marketplaces, EDI, 3PL).

### 5.1 Products and target businesses
- **Cin7 Core:** out-of-the-box SMB product for "manufacturers, retailers, e-commerce sellers, and wholesalers".
- **Cin7 Omni:** custom, quote-priced product for complex operations: **native EDI and 3PL integrations, multi-entity companies**, more configuration flexibility.
- Industries: food & beverage, fashion, furniture, health & beauty, manufacturing, sporting goods, wholesale & distribution.
- Claims 8,500+ customers and 125 million+ orders a year.
- **Roles:** user counts per plan are published (5 / 10 / 15 users); a detailed role model is *Not stated* on the pages read.

### 5.2 Features and modules
| Area | What Cin7 offers |
|---|---|
| **Products** | **Batch and expiry tracking** (all Core plans), serial tracking, additional units of measure (with assembly). Product variants: *Not stated* on pages read |
| **Warehouses** | Multi-warehouse, **bins**, stock transfers between locations, reorder points and automated reordering; **WMS mobile app** for pick, pack, restock, put-away and lookup. **Advanced WMS** adds multiple warehouse locations, kitting picks, delivery scheduling and **FIFO/FEFO pick-order enforcement**. Stock-take details: *Not stated* |
| **Purchasing** | Purchase order management, supplier management, lead times and supplier performance tracking |
| **Sales & fulfillment** | Order management across channels, **POS** (add-on), **B2B portal** (add-on), **3PL Connect**, EDI (via partners on Core, native on Omni) |
| **Costing** | COGS tracking is included. **Specific costing methods (FIFO / average / batch-specific) could not be verified**: the official help center refused automated access (HTTP 403) |
| **Barcode / mobile** | Barcode scanning on all plans; Standard and Advanced WMS mobile apps |
| **Portals** | **B2B customer portal** (add-on). Supplier portal: *Not stated* |
| **Reports** | "Over 70 reports"; consolidated multi-entity reports on Omni |
| **Integrations** | "700+ app partners"; Shopify, Amazon, WooCommerce, Magento, BigCommerce; QuickBooks Online, Xero |
| **AI** | **ForesightAI** demand forecasting (add-on), "Ask Me Anything" assistant, **Intelligent Document Recognition** (turns customer PO documents into sales orders), AI product descriptions |

### 5.3 Pricing (per month, USD)
| Plan | Price | Users | Integrations | Sale orders / year | Notes |
|---|---|---|---|---|---|
| Standard | $349 | 5 | 2 | 6,000 | Unlimited locations, single-location WMS |
| Pro | $599 | 10 | 4 | 24,000 | Adds MRP |
| Advanced | $1,199 | 15 | 6 | 120,000 | Advanced WMS |
| Omni | Quote | 8 | 5 | N/A | For larger, multi-entity enterprises |

ForesightAI, POS, B2B portal and 3PL Connect are paid add-ons.

### 5.4 Strengths and limitations
- ✅ Strongest **multichannel** story (POS + B2B + marketplaces + EDI + 3PL), large integration ecosystem, AI forecasting and document recognition.
- ⚠️ **Highest entry price** of the five ($349/month) with **annual order caps**.
- ⚠️ Many important pieces (POS, B2B portal, AI forecasting, 3PL) are **add-ons on top**.
- ⚠️ Accounting is external (QuickBooks/Xero).

---

## 6. Overview of Fishbowl

**Website:** https://www.fishbowlinventory.com/ · **Vendor:** Fishbowl (Utah, USA; operating since 2001)
**Positioning:** Inventory, warehouse and manufacturing for businesses "who've outgrown QuickBooks, Xero, or spreadsheets". Built **around** QuickBooks: it adds operations, it does not replace accounting.

### 6.1 Products and target businesses
- **Fishbowl Inventory (cloud):** for businesses that "stock, move, and sell finished goods". **Excludes manufacturing.**
- **Fishbowl Advanced (Warehouse / Manufacturing):** separate platform, cloud-hosted or self-managed, for manufacturers and multi-warehouse, **3PL or EDI-driven** fulfillment.
- Also: Fishbowl Time (time tracking), Commerce Suite, Payments, AI Insights.
- Industries: small manufacturers, food & beverage, specialty chemicals, 3PLs, multi-location distributors. Claims 6,000+ businesses.
- **Roles:** "Advanced permissions / roles" was listed on the pricing page as *"Available Q4"* (status as of Dec 2026 unclear).

### 6.2 Features and modules
| Area | What Fishbowl offers |
|---|---|
| **Products** | SKU, UoM, barcode/UPC per item; **lot, serial and expiry tracking** with forward/backward traceability (Scale plan); product variants: *Not stated* |
| **Warehouses** | **Unlimited warehouses and sub-locations** (Growth+), system-directed **put-away to a chosen bin**, **cycle counts** on mobile, transfer orders (marked "coming soon" for the new cloud product; existing in Advanced) |
| **Purchasing** | Auto-generated POs from reorder points and vendor lead times; scan-based receiving |
| **Sales & fulfillment** | Sales order → picking → shipping, "one scan at each step"; carrier rate shopping at pack time (UPS, FedEx, USPS, DHL, ShipStation and others); expiring stock picked first automatically (Scale) |
| **Manufacturing** | BOMs, work orders, MRP, labor and landed costing; multi-level BOMs in Advanced (single-level and kits in cloud) |
| **Costing** | *Not stated* on product pages; help center could not be read |
| **Barcode / mobile** | Mobile barcode scanning on phones, barcode printing, mobile app |
| **Portals** | **3PL client portals** with storage and handling billing (Advanced Warehouse); B2B portal add-on; supplier portal: *Not stated* |
| **Reports** | Dashboards; custom reports (add-on); "advanced reporting & governance" on Scale |
| **Integrations** | QuickBooks Online/Desktop/Enterprise, Xero, NetSuite; Shopify, Amazon, WooCommerce, BigCommerce; Salesforce, HubSpot; EDI (SPS Commerce and others) |
| **AI** | "Coralie" AI operations assistant whose drafts wait for human approval; demand forecasting (add-on or included by plan) |

### 6.3 Pricing (per month, billed annually, USD)
| Plan | Price | Users |
|---|---|---|
| Inventory Essentials | $229 | 2 |
| Inventory Growth | $429 | 5 |
| Inventory Scale | $729 | 10 |
| Advanced Warehouse | from $595 (quote) | 2 to 200+ |
| Advanced Manufacturing | from $675 (quote) | 2 to 200+ |

**An implementation package is required with every purchase**, and data migration excludes history.

### 6.4 Strengths and limitations
- ✅ Strong manufacturing and compliance traceability (GMP/FDA/ISO), 3PL client billing, deep QuickBooks integration.
- ⚠️ Two different platforms (cloud vs. Advanced) with different feature sets. Confusing for buyers.
- ⚠️ Several features were listed on the pricing page as "coming soon" or with past due dates (audit trails, roles, transfer orders in cloud).
- ⚠️ Expensive, with mandatory implementation fees.

---

## 7. Competitor Comparison Table

Legend: ✅ available · ➕ paid add-on or higher tier only · ❓ not stated on official sources read · ❌ not offered

| Criteria | Zoho Inventory | inFlow Inventory | Odoo Inventory | Cin7 (Core / Omni) | Fishbowl |
|---|---|---|---|---|---|
| **Target customers** | Small retail, e-commerce, dropshippers | Small wholesalers, distributors, field service (≤ 50 staff) | All sizes; manufacturing and distribution; ERP buyers | Multichannel product brands, wholesalers, retailers; Omni for enterprises | Manufacturers and distributors outgrowing QuickBooks; 3PLs |
| **Entry price (USD/month)** | Free; paid from $29 | $99 (+$499 onboarding) | Free (1 app); paid per user | $349 | $229 (+ implementation) |
| **Main features** | Inventory, orders, purchasing, shipping, multichannel | Inventory, orders, purchasing, B2B, scanning hardware | Full ERP-grade WMS: routes, putaway, wave picking, accounting | Multichannel ops: POS, B2B, EDI, 3PL, AI forecasting | Inventory, warehouse, manufacturing, traceability |
| **User roles & permissions** | Super Admin, Admin, Staff, custom roles | Per-user access rights; restrict by location/sales rep; PO approval limits | Per-app access rights; role-based task dashboards | User limits per plan; role detail ❓ | Advanced roles listed as upcoming ❓ |
| **Products, variants, units** | Item groups/variants, kits, UoM conversion ➕ | Categories, UoM; variants ❓ | Variants, UoM conversion, packagings ✅ | Extra UoM (assembly); variants ❓ | SKU + UoM; variants ❓ |
| **Batch / lot / serial / expiry** | ➕ Professional+ | ➕ add-on below Max | ✅ with full traceability | ✅ batch + expiry; serial ✅ | ➕ Scale plan, with traceability |
| **Warehouses & bins** | Multi-location (2-10), bins ➕ Premium+ | Locations + sublocations | Multi-warehouse, hierarchical locations, putaway rules | Multi-warehouse + bins | Unlimited warehouses + sub-locations; directed put-away |
| **Transfers** | Transfer orders with approval | Stock transfers with transit status | Inter-warehouse routes, multi-step | Location transfers | ✅ in Advanced; "coming soon" in cloud |
| **Stock counts** | ➕ Premium+ | ✅ | Scheduled cycle counts ✅ | ❓ | Cycle counts on mobile ✅ |
| **Purchasing & suppliers** | POs, receives, bills, vendor price lists | POs, RFQs, approvals, vendor prices | RFQs, reorder rules, blanket orders, bill matching, landed costs | POs, supplier performance | Auto-POs from reorder points |
| **Sales, picking, shipping** | Sales orders, picklists, packages, carrier labels | Quotes, pick lists, pick/pack/ship, labels | Single/batch/cluster/wave picking, carrier labels | Multichannel orders, WMS app, 3PL Connect | Scan-driven pick/pack/ship, rate shopping |
| **Costing methods** | FIFO or weighted average (per item) | Moving average (default), FIFO, LIFO, manual | Standard, AVCO, FIFO; perpetual or periodic | COGS tracked; method ❓ | ❓ |
| **Barcode & mobile** | ✅ apps (iOS, Android, Windows); barcode generation ➕ | ✅ apps + rugged scanner hardware | ✅ barcode app, offline | ✅ WMS mobile app | ✅ phone scanning |
| **Customer portal** | ✅ Standard+ | ➕ Showroom B2B | ✅ free portal users | ➕ B2B portal | ➕ B2B; 3PL client portal |
| **Supplier portal** | ➕ Professional+ | ❓ | ❓ | ❓ | ❓ |
| **Multi-warehouse / multi-branch** | ✅ capped by plan | ✅ unlimited on Pro+ | ✅ multi-warehouse and multi-company | ✅ unlimited; multi-entity on Omni | ✅ unlimited (Growth+) |
| **Reporting & analytics** | Standard reports; Zoho Analytics ➕ | Reports + AI Report Assistant | Forecast, aging, valuation, traceability | 70+ reports | Dashboards; custom reports ➕ |
| **Accounting built-in?** | No, via Zoho Books / Xero / QBO | No, via QBO / Xero | **Yes** (native Accounting app) | No, via QBO / Xero | No, built around QBO / Xero |
| **AI** | Zia, MCP server | AI Report Assistant, MCP | AI forecasting, agentic AI | ForesightAI ➕, document recognition | Coralie assistant, forecasting ➕ |
| **Unique features** | Free plan; vendor portal; Zoho ecosystem | Rugged scanner hardware; costing-method choice | Open source; routes and putaway engine; wave picking | POS + B2B + EDI + 3PL in one; 700+ integrations | Manufacturing compliance (GMP/FDA/ISO); 3PL billing |
| **Limitations / opportunities** | 2 users on most plans; key WMS features gated | Pricey for small teams; lot/serial as add-ons; no supplier portal | Complex setup; needs partners; per-user cost; ERP-style UI | Highest price; order caps; many add-ons | Two platforms; delayed features; mandatory implementation |

---

## 8. The Three Main Product Questions

### 8.1 Who pays for this software?

#### Paying customer segments
| Segment | Why they pay | Size of need |
|---|---|---|
| **Wholesalers & distributors** (e.g. FMCG, pharma, electronics, auto-parts distributors; cash-and-carry) | Large SKU counts, bulk purchasing, credit customers, margins that depend on accurate costing, several godowns/warehouses, **FBR e-invoicing obligation** | **Primary segment**: highest pain, stock is their whole business |
| **Retail & multi-store retailers** (chains, pharmacies, apparel brands) | Stock spread across shops, transfers between branches, stock-outs on fast movers, shrinkage; Tier-1 retailers must integrate with FBR POS | Strong: need branch visibility and transfers |
| **Small & mid-size manufacturers** (e.g. textile/garments, food, chemicals, plastics) | Raw materials and finished goods, batches/expiry, purchasing against production | Medium: need batches and costing; full manufacturing (BOM/MRP) can be a later phase |
| **E-commerce sellers** shipping via TCS / Leopards / PostEx | Stock across channels, courier booking, high return rates, **COD money held by couriers** | Medium: need courier and COD reconciliation integrations |
| **Warehouses & 3PL companies** | Store goods for many clients; need bins, receiving, dispatch and per-client billing | Niche but valuable: needs client portal and billing |

#### Who decides and who approves
| Company size | Who decides | Who approves the budget | Who influences |
|---|---|---|---|
| Small (≤ 20 staff) | **Owner** | Owner | Store/warehouse in-charge, accountant |
| Mid-size (20 to 200 staff) | **Operations / supply-chain head** or GM | **Owner / CEO / CFO** | Warehouse manager, accounts head, IT person |
| 3PL / larger distributor | Operations director | CFO / board | Warehouse managers, key clients |

**Why they pay:** the cost of *not* having the system is visible in money: lost sales from stock-outs, cash tied up in overstock, expired or missing stock, picking errors, and hours spent reconciling spreadsheets. If the subscription is clearly smaller than one month's stock loss, the owner sees a direct return.

#### How a SaaS subscription could work
Our research shows two common pricing levers: **per user** (Odoo) and **per organization with caps on users, locations and orders** (Zoho, inFlow, Cin7, Fishbowl). Customers repeatedly complain about **user caps** (Zoho: 2 users on most plans) and **features gated by tier** (batch tracking, bins, counts).

**Proposed model (draft for discussion; prices in PKR, excluding tax):**

| Plan | Indicative price / month | Target | Warehouses | Office users | Warehouse staff (mobile) | Monthly orders | Key features |
|---|---|---|---|---|---|---|---|
| **Starter** | PKR 4,999 | Single shop / small trader | 1 | 3 | 3 | 1,000 | Products, stock, purchasing, sales, customer credit ledger, barcode, basic reports |
| **Growth** | PKR 14,999 | Wholesaler / distributor | 3 | 10 | 15 | 10,000 | + **FBR e-invoicing**, bins, transfers, stock counts, batches/expiry, supplier & customer portals, payables/receivables |
| **Business** | PKR 34,999 | Multi-branch / mid-size | 10 | 30 | Unlimited | 50,000 | + approvals, advanced reports (ABC, dead stock, margin), AI reorder suggestions, courier integrations, API |
| **Enterprise / 3PL** | Custom quote | Large / logistics | Custom | Custom | Unlimited | Custom | + 3PL client billing, FBR POS integration, SSO, dedicated support |

*Price points are a starting hypothesis: above basic local accounting tools (HysabOne from PKR 3,499) because we include warehouse execution, and far below global tools (Zoho Premium ≈ USD 129, Cin7 USD 349+). They must be validated with real customers.*

Design principles:
- **Monthly and yearly billing** (≈ 2 months free on yearly).
- **Warehouse staff priced separately and cheaply, or not at all**, since they only use scanning tasks. This removes the biggest objection to per-user pricing.
- **Core control features (batches, counts, bins) available early, not locked to top tiers.**
- **Portal users (suppliers, customers) free**, as Odoo does; they bring data in and reduce office work.
- PKR pricing, a 14-day free trial, and payment by bank transfer, Raast, JazzCash or Easypaisa (card billing alone excludes many Pakistani SMBs).

### 8.2 Who uses it every day?

| User | What they need from the system | Most-used features | Device |
|---|---|---|---|
| **Super Admin** (our platform) | Manage tenant companies, subscriptions, plans, billing, platform health, support access | Company list, plan management, usage metrics, suspend/activate, audit logs | Desktop |
| **Company Admin / Owner** | Total control and visibility: stock value, cash, margins, staff, branches | Dashboard (stock value, low stock, receivables/payables), reports, user and role management, warehouse setup, approvals | Desktop + mobile (dashboard) |
| **Warehouse Manager** | Know what is in the warehouse, what is arriving and what must go out today; keep stock accurate | Stock by location/bin, receiving queue, transfers, pick lists, stock counts and variance approval, adjustments, low-stock alerts | Desktop + tablet |
| **Purchase Officer** | Buy the right quantity at the right price from the right supplier, on time | Reorder suggestions, purchase requests → POs, supplier list and price history, PO tracking, matching goods received to supplier invoices | Desktop |
| **Sales Officer** | Sell what is actually available and deliver on time | Customers, price lists, quotations → sales orders, live availability, order status, delivery tracking, credit limit checks | Desktop + mobile |
| **Warehouse Staff** | Simple, fast, error-proof tasks; no complex screens | **Mobile scanning tasks:** receive, put away, pick, pack, count, transfer | **Phone / handheld scanner** |
| **Accountant** | Correct stock value, cost of goods sold, payables and receivables | Supplier invoices and payments, customer invoices and receipts, aging reports, stock valuation (FIFO/average), COGS and margin reports, export to accounting | Desktop |
| **Supplier** (portal) | Know what was ordered and get paid | View/confirm POs, update expected delivery dates, upload invoices, see payment status | Web / mobile |
| **Customer** (portal) | Order easily and know where the order is | Browse catalog with their prices, place orders, track deliveries, download invoices, see balance | Web / mobile |

**Key insight:** the people who touch the system most often (warehouse staff) are the ones existing products serve worst: they get a shrunken desktop UI or a paid add-on app. Designing **mobile-first task screens** for them is central to accurate data.

### 8.3 What problem does it solve?

| # | Problem faced by companies | Business impact | How our system addresses it |
|---|---|---|---|
| 1 | Stock kept in **spreadsheets or registers**, always out of date | Decisions based on wrong numbers | Every receipt, sale, transfer and adjustment updates stock **in real time** from one central database |
| 2 | **Stock-outs** lose sales; **overstock** ties up cash | Lost revenue and poor cash flow | Reorder points, min/max levels, low-stock alerts and **reorder suggestions** based on sales history and lead time |
| 3 | Products **cannot be found** because locations are not recorded | Wasted time, "phantom" stock-outs | **Warehouse → zone → rack → bin** locations; put-away records where each item is |
| 4 | Stock **lost, damaged or expired** without notice | Direct financial loss | Batch/lot and expiry tracking, **near-expiry alerts**, FEFO picking, damage/scrap recorded with reasons |
| 5 | Purchase orders and deliveries **not tracked or matched** to invoices | Paying for goods never received; disputes | PO → goods receipt → supplier invoice **3-way matching**, with mismatches flagged |
| 6 | **Wrong or late orders** because picking/packing is manual | Customer complaints, returns | System-generated **pick lists**, barcode-verified picking and packing, order status tracking |
| 7 | No reliable way to **count stock** and explain differences | Shrinkage is invisible | Scheduled **cycle counts** on phones, blind counts, variance report with reason codes, manager approval |
| 8 | **Unclear transfers** between warehouses and branches | Stock "disappears in transit" | Transfer orders with **In Transit** status, dispatch and receipt confirmation by both sides |
| 9 | Not knowing the **real cost and margin** | Underpricing, hidden losses | **FIFO or weighted average costing**, landed costs, margin by product/customer |
| 10 | **Overdue customer payments** and unpaid supplier invoices | Cash-flow stress | Receivables and payables with **aging reports**, credit limits, due-date reminders |
| 11 | **Slow, manual reports** that don't say what to reorder or stop buying | Reactive management | Ready reports: **dead stock, ABC analysis, slow movers, reorder list, margin by product** |
| 12 | **No single view** across multiple warehouses | Excess stock in one branch, shortage in another | **Consolidated stock view** across all warehouses with transfer suggestions |

**In one sentence:** our system replaces scattered spreadsheets, registers and WhatsApp messages with **one centralized, digital and integrated platform** where purchasing, warehouse, sales and accounts work on the same live data.

---

## 9. Market Gaps & Opportunities

Gaps found during the research, each with evidence from §2 to §7:

| # | Gap observed in existing products | Evidence | Opportunity for us |
|---|---|---|---|
| G1 | **Essential control features locked behind expensive tiers** | Zoho: batch/serial on Professional+, bins and counts on Premium+; inFlow: lot/serial as add-ons; Fishbowl: traceability on Scale ($729) | Include batches, bins and stock counts in the **mid tier**: features that prevent loss should not be luxury features |
| G2 | **User caps punish warehouse teams** | Zoho: 2 users on 4 of 5 plans; inFlow Lite: 2 users; Odoo: per user | **Cheap or free warehouse-staff seats** limited to mobile tasks |
| G3 | **Warehouse staff UX is an afterthought** | WMS apps sold as add-ons (Cin7 Advanced WMS); Odoo is a general ERP UI | **Mobile-first task app**: big buttons, scan → confirm, minimal typing, works on a cheap Android phone |
| G4 | **Accounting is separate** in 4 of 5 tools | Zoho → Zoho Books; inFlow, Cin7, Fishbowl → QuickBooks/Xero | Built-in **payables, receivables and stock valuation** for SMBs that don't run QuickBooks/Xero (common outside North America) |
| G5 | **Supplier portals are rare** | Only Zoho offers one (Professional+); others not stated | **Supplier portal included**: confirm PO, update dates, upload invoice, see payment status |
| G6 | **High total cost of entry** | inFlow $499 onboarding; Fishbowl mandatory implementation; Cin7 starts at $349/month; Odoo uses partners | **Self-onboarding**: guided setup wizard, Excel import templates, sample data, no mandatory fees |
| G7 | **Complexity** | Odoo routes/valuation need experts; Fishbowl runs two different platforms | **Opinionated defaults**: sensible standard flows, with advanced options hidden until needed |
| G8 | **No fit for Pakistan** | Global tools: Western carriers, QuickBooks/Xero focus, USD/CAD pricing, no FBR integration. Local tools: strong on accounting and FBR, weak on warehouse execution (per their own marketing, §1.4) | **Pakistan-first localization:** PKR, 18 % sales tax + 4 % unregistered-buyer tax, **FBR Digital Invoicing**, customer credit (*udhaar/khata*) and post-dated cheques, JazzCash/Easypaisa/Raast payments, TCS/Leopards/PostEx/Trax/M&P with COD reconciliation, English + Urdu UI |
| G9 | **AI is mostly a paid add-on or a chat bolt-on** | Cin7 ForesightAI add-on; Fishbowl forecasting add-on | **Practical AI built into daily work**: reorder suggestions on the PO screen, dead-stock alerts, anomaly detection on counts |
| G10 | **Reporting that does not drive action** | Standard reports exist, but advanced analytics need extra tools (Zoho Analytics on Enterprise; custom reports add-on in Fishbowl) | **Action-oriented reports**: ABC, dead stock, margin, aging, each with a button to act (create PO, transfer, discount) |
| G11 | **Weak offline support** | Only Odoo states offline barcode operation | **Offline-capable mobile tasks** that sync later, important for warehouses with poor connectivity |

---

## 10. Proposed Product Value Proposition

> **One live system for stock, purchasing, sales and money, built for small and mid-size businesses that hold stock, and simple enough for the person holding the scanner.**

**What makes it useful.** Purchasing, warehouse, sales and accounts work on the same real-time data. Every quantity has a location, a cost and a history, so the owner always knows **what is in stock, where it is, what it is worth and what to buy next**.

**Why switch from spreadsheets or an existing system.** Spreadsheets are always behind and depend on one person. Existing tools are either too basic, too expensive once you add users and add-ons, or too complex to set up without consultants. We offer a guided setup with Excel import, essential control features in affordable plans, and no mandatory onboarding fees.

**How it saves time and reduces stock-outs, overstock and loss.**
- Reorder suggestions and low-stock alerts prevent **stock-outs**.
- Dead-stock and ABC reports stop **overbuying** slow items.
- Bins, batch/expiry tracking, cycle counts and barcode-verified picking reduce **loss, expiry and picking errors**.
- Scanning replaces manual entry, saving hours of data entry and reconciliation each week.

**How it improves coordination.** A sales order instantly shows availability; a purchase order is visible to the warehouse before the truck arrives; receiving updates stock and tells the accountant what to pay. There is one status trail instead of phone calls and messages.

**How owners control stock value, cost and cash flow.** Live stock valuation (FIFO or weighted average), landed costs, margin by product and customer, receivables/payables aging and a consolidated multi-warehouse view.

**Value for each group.**
- **Warehouse staff:** simple phone tasks; scan, confirm, done.
- **Suppliers:** a portal to confirm orders, update deliveries, upload invoices and see payment status. Fewer calls.
- **Customers:** order online at their own prices, track deliveries and download invoices.

---

## 11. Suggestions for Improving and Differentiating Our Product

Ten suggestions, ordered roughly by impact versus effort:

1. **Mobile-first "Task Inbox" for warehouse staff.** Each staff member opens the app and sees today's tasks (*Receive PO-102*, *Pick SO-455*, *Count Rack B-3*). Each task is a guided scan flow with large buttons, works on low-cost Android phones, and supports **offline mode** with later sync. *(Gaps G2, G3, G11)*

2. **Fair, simple pricing.** Free or very cheap scanner-only seats, free supplier and customer portal users, batches/bins/counts available from the mid tier, no mandatory onboarding fee. *(G1, G2, G6)*

3. **Built-in money flow for SMBs.** Supplier invoices, customer invoices, payments, credit limits and **aging reports** inside the product, plus export to external accounting for those who need it. *(G4)*

4. **3-way matching by default.** PO ↔ goods received ↔ supplier invoice, with automatic flags on quantity and price mismatches before payment. *(Problem 5)*

5. **Supplier portal included in the core.** PO confirmation, delivery date updates, Advance Shipping Notice, invoice upload, payment status. *(G5)*

6. **Smart, explainable reorder suggestions.** A suggested quantity on the PO screen calculated from average daily sales, lead time, safety stock and current open POs, with the reasoning shown ("you sell 12/day, supplier takes 7 days…"). Later versions can add seasonal forecasting. *(G9)*

7. **Action-oriented analytics.** Dead stock, slow movers, ABC classification, margin by product/customer and near-expiry. Every report row has an action: *create PO*, *transfer*, *mark for discount*. *(G10)*

8. **Count-and-explain stock audits.** Scheduled cycle counts (ABC-driven frequency), blind counting, variance reasons (damage, theft, data error) and manager approval, so shrinkage becomes visible and measurable. *(Problem 7)*

9. **Built for Pakistan from day one.** *(G8)*
   - **FBR Digital Invoicing** built in (through PRAL or a licensed integrator), with the FBR invoice number and QR printed on every invoice. This is a legal requirement for registered businesses and a strong selling point.
   - Sales-tax engine: 18 % standard, +4 % for unregistered buyers, configurable rates and exemptions per product (budget changes every June).
   - **Customer credit (udhaar/khata)** ledgers, credit limits, post-dated cheque register, and balance reminders by **WhatsApp/SMS**.
   - Payments by cash, cheque, bank transfer, **Raast, JazzCash, Easypaisa**.
   - Courier booking, tracking and **COD reconciliation** with TCS, Leopards, PostEx, Trax and M&P.
   - **English + Urdu** interface, at least for the warehouse mobile app.
   - PKR pricing paid by local methods. *(FBR POS integration for Tier-1 retailers is a later-phase item.)*

10. **Guided self-onboarding.** Setup wizard (company → warehouses → bins → products), Excel templates for products, opening stock, customers and suppliers, plus a demo company with sample data so users can learn safely. *(G6, G7)*

**Later-phase ideas (not for MVP):** multi-step receiving (dock → QC → stock), wave/batch picking, 3PL per-client storage billing, light manufacturing (BOM/assembly), marketplace integrations, AI anomaly detection on adjustments, and an AI assistant that answers "what should I reorder this week?".

---

## 12. Sources and Reference Links

All pages accessed on 11 December 2026.

### Zoho Inventory
- Product homepage: https://www.zoho.com/inventory/
- Pricing: https://www.zoho.com/inventory/pricing/
- Features: https://www.zoho.com/inventory/features/
- AI in Zoho Inventory: https://www.zoho.com/inventory/features/ai-in-inventory/
- Help: inventory valuation reports (FIFO / weighted average): https://www.zoho.com/inventory/help/reports/inventory-valuation-reports.html
- Help: users and roles: https://www.zoho.com/inventory/help/settings/users.html
- Help: transfer orders: https://www.zoho.com/inventory/help/warehouses/transfer-orders.html
- Help: picklists: https://www.zoho.com/inventory/help/picklist/

### inFlow Inventory
- Homepage: https://www.inflowinventory.com/
- Features: https://www.inflowinventory.com/features
- Pricing: https://www.inflowinventory.com/software-pricing-inflow
- Support: costing methods: https://www.inflowinventory.com/support/cloud/can-i-choose-how-to-handle-cost-moving-average-fifo-lifo-etc
- Support: managing products: https://www.inflowinventory.com/support/managing-products

### Odoo Inventory
- Overview: https://www.odoo.com/app/inventory
- Features: https://www.odoo.com/app/inventory-features
- Pricing: https://www.odoo.com/pricing
- Documentation, inventory valuation configuration (v18): https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/product_management/inventory_valuation/inventory_valuation_config.html

### Cin7
- Homepage: https://www.cin7.com/
- Pricing: https://www.cin7.com/pricing/
- Cin7 Core: https://www.cin7.com/core/
- Cin7 Omni: https://www.cin7.com/solutions/omni/
- Inventory management features: https://www.cin7.com/features/inventory/inventory-management/
- Note: the Cin7 Core help center (https://help.core.cin7.com/) refused automated access, so costing methods could not be verified.

### Fishbowl
- Homepage: https://www.fishbowlinventory.com/
- Pricing: https://www.fishbowlinventory.com/pricing
- Inventory (cloud): https://www.fishbowlinventory.com/inventory
- Manufacturing: https://www.fishbowlinventory.com/manufacturing
- Warehouse management: https://www.fishbowlinventory.com/warehouse-management
- Features and integrations: https://www.fishbowlinventory.com/features
- Fishbowl Time: https://www.fishbowlinventory.com/fishbowl-time
- Note: the Fishbowl help center (https://help.fishbowlinventory.com/) loads only through JavaScript and could not be read, so costing methods could not be verified.

### Market data
- Mordor Intelligence, Inventory Management Software Market: https://www.mordorintelligence.com/industry-reports/inventory-management-software-market
- Grand View Research, Inventory Management Software Market: https://www.grandviewresearch.com/press-release/global-inventory-management-software-market
- Virtue Market Research, Inventory Management Software Market: https://virtuemarketresearch.com/report/inventory-management-software-market
- MarketsandMarkets, Warehouse Management System Market: https://www.marketsandmarkets.com/Market-Reports/warehouse-management-system-market-41614951.html
- Fortune Business Insights, WMS Market: https://www.fortunebusinessinsights.com/industry-reports/warehouse-management-system-wms-market-101788
- Mordor Intelligence, WMS Market: https://mordorintelligence.com/industry-reports/warehouse-management-system-market
- Meticulous Research, WMS Market: https://www.meticulousresearch.com/product/warehouse-management-system-market-7325
- Expert Market Research, WMS Market (SME cloud adoption): https://www.marketresearch.com/Expert-Market-Research-v4220/Warehouse-Management-System-WMS-Size-44619791/

### Pakistan market
- FBR, FAQs on e-invoicing (S.R.O. 709(I)/2025): https://fbr.gov.pk/faqs/173967/173969
- FBR, POS integrated retailers list: https://www.fbr.gov.pk/pos-integrated-retailers/163085/163089
- FBR, POS legal provisions: https://www.fbr.gov.pk/pos-legal-provisions/163085/163086
- KPMG Pakistan, brief on integration rules (S.R.O. 69(I)/2025): https://assets.kpmg.com/content/dam/kpmg/pk/pdf/2025/02/A-Brief-on-Integration-Rules.pdf
- Regfollower, FBR e-invoicing implementation schedule: https://regfollower.com/pakistan-fbr-updates-e-invoicing-implementation-schedule/
- VATupdate, FBR sales tax framework 2025-26 (18 % standard, +4 % unregistered): https://www.vatupdate.com/2025/08/25/fbr-announces-revised-sales-tax-rates-and-provisions-for-2025-26-fiscal-year
- Express Tribune, SMEs make up 99 % of businesses and 78 % of jobs: https://tribune.com.pk/story/2637261/smes-make-up-99-of-businesses-78-of-jobs
- Dawn, integrating SMEs into value chains: https://www.dawn.com/news/1898442/integrating-smes-into-value-chains
- PIDE, SME sector in Pakistan: https://file.pide.org.pk/uploads/sme-sector-in-pakistan.pdf
- Express Tribune, digital payments target merchant growth (Raast/JazzCash): https://tribune.com.pk/story/2630109/digital-payments-target-merchant-growth
- ProPakistani, Easypaisa enables Raast P2M: https://propakistani.pk/2024/06/12/easypaisa-enables-raast-p2m-payments-to-digitize-person-to-merchant-transactions
- Courier integration examples (Shopify app listing covering TCS, Leopards, PostEx, Trax, M&P): https://apps.shopify.com/universal-courier-pakistan
- Local competitors (vendor sites): HysabOne https://hysabone.com/erp-software-pakistan/ · Moneypex https://moneypex.com/pk/distribution

---

### Information that could not be verified (open items)
| Item | Reason |
|---|---|
| Cin7 costing methods, stock-take and variant details | Official help center blocked automated access (HTTP 403) |
| Fishbowl costing methods | Help center requires JavaScript; not stated on product pages |
| Fishbowl features marked "Q4" / "coming soon" | Pricing page shows past dates; current status unknown |
| inFlow product variants | Not stated on the pages read |
| Odoo prices in USD | Pricing page displayed CAD only and did not clearly label yearly vs. monthly figures |
| Hands-on product demos and dashboards | Not performed: requires creating trial accounts (see next steps) |

### Suggested next steps to close this phase
1. Sign up for the free trials (Zoho Inventory, inFlow, Odoo One App Free) and take screenshots of each dashboard, product screen, receiving flow and pick list for the appendix.
2. Talk to 3 to 5 Pakistani wholesalers/distributors to validate the PKR price points, the udhaar/credit workflow and how they currently handle FBR invoicing.
3. Confirm the FBR Digital Invoicing technical route (PRAL API directly vs. a licensed integrator) before Phase 2 design.
4. Review this report with the supervisor and agree on the MVP scope for Phase 2.
