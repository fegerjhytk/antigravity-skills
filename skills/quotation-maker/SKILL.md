---
name: quotation-maker
description: >
  Creates pixel-perfect, highly professional commercial design & video service quotations
  and invoices in PDF format. Supports complete customization of vendor/client details,
  line items, quantities, rates, complimentary trial items, pricing notes, terms, bank details,
  and authorized signatures, with auto-calculation and high-res PNG previews.
---

# Quotation Maker Skill

## Purpose
Builds elegant, pixel-perfect commercial quotations and billing documents in PDF format for creative design, video production, and commercial deliverables. Every single element across the document is **100% customizable** through a structured JSON configuration, command-line arguments, natural language agent prompts, or automatic output folder scanning.

---

## Canonical Skill Location (Mandatory Rule)

* **Skill Home Directory**:
  ```
  /Users/designdrop/Library/CloudStorage/GoogleDrive-deepaanshukumar@gmail.com/Shared drives/Zept/Script/Skill Antigravity/quotation-maker/
  ```
* **Global Discovery Symlink**:
  ```
  ~/.gemini/config/skills/quotation-maker
  ```

---

## 🛠️ Everything That Can Be Changed

Every single text string, address, calculation, note, and asset in the quotation is dynamically configurable:

| Section | Customizable Elements | Description / Notes |
|---------|------------------------|---------------------|
| **1. Header & Meta** | `header_brand`<br>`quotation_no`<br>`date`<br>`currency` | Top brand text, reference number (e.g. `VC/SAE/2026/031`), invoice/quote date, currency code (`INR`, `USD`, etc.) |
| **2. Vendor (FROM)** | `name`<br>`address_lines`<br>`gstin_state`<br>`email`<br>`phone` | Vendor legal entity name, multi-line street address, GSTIN/UIN number, state code, and contact email |
| **3. Client (QUOTATION FOR)** | `name`<br>`address_lines`<br>`gstin_state` | Client company name, facility/office address, GSTIN/UIN, and state code |
| **4. Service Headings** | `service_heading`<br>`service_subheading` | Main section banner (e.g. `PRODUCT CREATIVE DESIGN & VIDEO SERVICES`) and top-right summary tag |
| **5. Line Items Table** | `no`<br>`description`<br>`qty`<br>`rate`<br>`amount`<br>`is_trial` | - Number / serial code<br>- Deliverable name & specifications<br>- Quantity<br>- Unit rate<br>- Amount (auto-calculated from `qty * rate` if omitted)<br>- `is_trial: true` sets rate and amount to **0** with bold emphasis |
| **6. Total Amount** | `total_amount` | Automatically summed across all non-trial line items |
| **7. Pricing Notes** | `pricing_notes` | Array of customizable policy points (e.g. duration thresholds, GST status, trial clauses) |
| **8. Terms & Turnaround** | `terms` | Array of bullet points covering turnaround times, revision limits, source requirements, and payment schedule |
| **9. Bank Details** | `bank_name`<br>`account_no`<br>`branch`<br>`ifsc` | Complete banking wire transfer instructions |
| **10. Signatory** | `company_title`<br>`signatory_title`<br>`signature_image_path` | Entity signatory text, signature image overlay (PNG/JPG with transparency), and title line |
| **11. Footer** | `footer_text` | Bottom footer notice (e.g. `This is a Computer Generated Quotation`) |

---

## 🚀 Execution Modes

### Mode 1 — Fast Generation via JSON Config (Recommended)

Edit or copy the template JSON at `templates/quotation_template.json` and run:

```bash
python3 "/Users/designdrop/Library/CloudStorage/GoogleDrive-deepaanshukumar@gmail.com/Shared drives/Zept/Script/Skill Antigravity/quotation-maker/scripts/generate_quotation.py" \
  --config "/path/to/my_config.json" \
  --output "/Users/designdrop/Desktop/My_Quotation.pdf"
```

### Mode 2 — Auto-Scan Output Folder Mode

Automatically detects rendered videos (`.mp4`, `.mov`) and creative posts (`.png`, `.jpg`), pairs matching names into combos (`Rate: ₹2,100`), lists standalone videos (`Rate: ₹1,800`) and posts (`Rate: ₹400`), and automatically flags trial items:

```bash
python3 "/Users/designdrop/Library/CloudStorage/GoogleDrive-deepaanshukumar@gmail.com/Shared drives/Zept/Script/Skill Antigravity/quotation-maker/scripts/generate_quotation.py" \
  --scan-folder "/Users/designdrop/Library/CloudStorage/GoogleDrive-deepaanshukumar@gmail.com/My Drive/Zigma/Output" \
  --output "/Users/designdrop/Desktop/Auto_Scanned_Quotation.pdf"
```

### Mode 3 — CLI Quick Overrides

Quickly change the quotation number, date, or client without editing JSON:

```bash
python3 "/Users/designdrop/Library/CloudStorage/GoogleDrive-deepaanshukumar@gmail.com/Shared drives/Zept/Script/Skill Antigravity/quotation-maker/scripts/generate_quotation.py" \
  --quotation-no "VC/SAE/2026/032" \
  --date "15-Sep-2026" \
  --client-name "ABC Enterprises Pvt Ltd" \
  --output "/Users/designdrop/Desktop/Quotation_032.pdf"
```

---

## 📋 JSON Configuration Schema

```json
{
  "quotation_no": "VC/SAE/2026/031",
  "date": "14-Sep-2026",
  "currency": "INR",
  "vendor": {
    "header_brand": "VANDANA CREATION",
    "name": "Vandana Creation",
    "address_lines": [
      "RZK-36C, KH No.303-304, First Floor,",
      "Gali No.2B, Kamal Park, New Delhi- 110045",
      "Delhi - 110045, India"
    ],
    "gstin_state": "GSTIN/UIN: 07BAIPS5300L1ZI  |  State: Delhi (07)",
    "email": "vandanacreation9@gmail.com"
  },
  "client": {
    "name": "SAE Global Private Limited",
    "address_lines": [
      "Plot No.250, Kundli Industrial Area, Phase-V",
      "Sector-53, District-Sonipat",
      "Haryana - 131028, India"
    ],
    "gstin_state": "GSTIN/UIN: 06ABLCS2636M1ZW  |  State: Haryana (06)"
  },
  "service_heading": "PRODUCT CREATIVE DESIGN & VIDEO SERVICES",
  "service_subheading": "Total Work Completed (Itemized Deliverables)",
  "items": [
    {
      "no": "01",
      "description": "Zigma Alpha Dry Iron - Product Post and Video Included (Trial)",
      "qty": 1,
      "rate": 0,
      "amount": 0,
      "is_trial": true
    },
    {
      "no": "02",
      "description": "ZIGMA Immersion Heater Promo - Product Post and Video Included (300+1800)",
      "qty": 1,
      "rate": 2100,
      "amount": 2100,
      "is_trial": false
    }
  ],
  "pricing_notes": [
    "Videos above 50 sec will be quoted separately based on duration, number of scenes, and complexity.",
    "Zigma Alpha Dry Iron & Zigma Brut Dry Iron (Posts + Videos) are provided as complimentary Trial deliverables at 0.",
    "Rates above are exclusive of GST; applicable taxes will be charged as required."
  ],
  "terms": [
    "Minimum turnaround: 1 day per creative, depending on the work.",
    "Work will be started after receiving the required product images, content, references, and instructions.",
    "Reasonable revisions are included. Any major changes or additional requirements can be discussed separately.",
    "For urgent requirements, please discuss the timeline in advance.",
    "Payment terms: As mutually agreed."
  ],
  "bank_details": {
    "bank_name": "BANK OF BARODA",
    "account_no": "07920200001811",
    "branch": "NARAINA, DELHI-110028",
    "ifsc": "BARB0INDNAR"
  },
  "signatory": {
    "company_title": "FOR VANDANA CREATION",
    "signatory_title": "Authorised Signatory",
    "signature_image_path": "assets/signature.png"
  },
  "footer_text": "This is a Computer Generated Quotation"
}
```

---

## 🎨 Design & Layout Specifications

- **Page Dimension**: ISO A4 (`595.28 pt × 841.89 pt`).
- **Margins**: Left `45.35 pt` (16 mm), Right `45.35 pt` (usable width: `504.57 pt`).
- **Grid Balance**:
  - Automatically calculates optimal table row height based on item count (from 2 up to 12 items) to guarantee a pristine single-page layout.
  - Header row filled with `#F5F5F5` and 0.65 pt / 0.72 pt borders.
  - Total summary row filled with `#F8F8F8` with heavy 0.9 pt baseline.
  - Signature sits directly above the `Authorised Signatory` underscore.
- **Font Stack**: ReportLab Type-1 Helvetica & Helvetica-Bold (guaranteed clean vector PDF rendering on all devices).
