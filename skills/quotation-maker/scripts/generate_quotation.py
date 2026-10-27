#!/usr/bin/env python3
"""
Quotation Generator Engine — quotation-maker skill
Generates professional, pixel-perfect commercial quotations in PDF format.
Everything is 100% customizable via JSON config, CLI arguments, or programmatic Python call.
"""

import os
import sys
import json
import argparse
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors

# Default Palette
COLOR_DARK = colors.Color(0.09, 0.09, 0.09)
COLOR_GRAY = colors.Color(0.40, 0.40, 0.40)
COLOR_BORDER = colors.Color(0.722, 0.722, 0.722)
COLOR_SUBTLE = colors.Color(0.90, 0.90, 0.90)
COLOR_HEADER_BG = colors.Color(0.961, 0.961, 0.961)
COLOR_TOTAL_BG = colors.Color(0.975, 0.975, 0.975)

DEFAULT_CONFIG = {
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
            "is_trial": True
        },
        {
            "no": "02",
            "description": "Zigma Brut Dry Iron - Product Post and Video Included (Trial)",
            "qty": 1,
            "rate": 0,
            "amount": 0,
            "is_trial": True
        },
        {
            "no": "03",
            "description": "ZIGMA Immersion Heater Promo - Product Post and Video Included (300+1800)",
            "qty": 1,
            "rate": 2100,
            "amount": 2100,
            "is_trial": False
        },
        {
            "no": "04",
            "description": "ZIGMA Heater Promo 9:16 - Product Post and Video Included (300+1800)",
            "qty": 1,
            "rate": 2100,
            "amount": 2100,
            "is_trial": False
        },
        {
            "no": "05",
            "description": "Zigma Quartz Heater Promo 9:16 (v2) - Product Post and Video Included (300+1800)",
            "qty": 1,
            "rate": 2100,
            "amount": 2100,
            "is_trial": False
        },
        {
            "no": "06",
            "description": "Z-06 Room Heater Promo (16:9 Landscape) - Product Post and Video Included (300+1800)",
            "qty": 1,
            "rate": 2100,
            "amount": 2100,
            "is_trial": False
        },
        {
            "no": "07",
            "description": "Ganesh Chaturthi - Festival Creative Post",
            "qty": 1,
            "rate": 400,
            "amount": 400,
            "is_trial": False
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
        "signature_image_path": os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "signature.png")
    },
    "footer_text": "This is a Computer Generated Quotation"
}

def format_currency(val):
    if isinstance(val, (int, float)):
        if val == 0:
            return "0"
        return f"{int(val):,}"
    return str(val)

def build_pdf(config, output_pdf_path):
    width, height = A4
    left = 45.354
    right = 549.921
    content_width = right - left

    c = canvas.Canvas(output_pdf_path, pagesize=A4)

    # 1. HEADER
    vendor = config.get("vendor", {})
    client = config.get("client", {})
    currency = config.get("currency", "INR")
    
    c.setFillColor(COLOR_GRAY)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(left, 804, vendor.get("header_brand", "VANDANA CREATION").upper())

    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica-Bold", 18)
    c.drawString(left, 780, "QUOTATION")

    c.setFont("Helvetica-Bold", 7.5)
    c.drawRightString(right, 786, f"Quotation No. {config.get('quotation_no', '')}")

    c.setFont("Helvetica", 7.5)
    c.drawRightString(right, 774, f"Date: {config.get('date', '')}")

    c.setStrokeColor(COLOR_DARK)
    c.setLineWidth(0.9)
    c.line(left, 762, right, 762)

    # 2. FROM & QUOTATION FOR
    c.setStrokeColor(COLOR_BORDER)
    c.setLineWidth(0.55)
    c.line(326.0, 750, 326.0, 672)

    # FROM (Left Column)
    c.setFillColor(COLOR_GRAY)
    c.setFont("Helvetica-Bold", 6.8)
    c.drawString(left, 745, "FROM")

    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica-Bold", 9.0)
    c.drawString(left, 732, vendor.get("name", ""))

    c.setFont("Helvetica", 6.8)
    cur_y = 721
    for line in vendor.get("address_lines", []):
        c.drawString(left, cur_y, line)
        cur_y -= 9.9
    if vendor.get("gstin_state"):
        c.drawString(left, cur_y, vendor.get("gstin_state"))
        cur_y -= 9.9
    if vendor.get("email"):
        c.drawString(left, cur_y, f"E-Mail: {vendor.get('email')}")
        cur_y -= 9.9

    # QUOTATION FOR (Right Column)
    col_right_x = 340.16
    c.setFillColor(COLOR_GRAY)
    c.setFont("Helvetica-Bold", 6.8)
    c.drawString(col_right_x, 745, "QUOTATION FOR")

    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica-Bold", 9.0)
    c.drawString(col_right_x, 732, client.get("name", ""))

    c.setFont("Helvetica", 6.8)
    cur_y = 721
    for line in client.get("address_lines", []):
        c.drawString(col_right_x, cur_y, line)
        cur_y -= 9.9
    if client.get("gstin_state"):
        c.drawString(col_right_x, cur_y, client.get("gstin_state"))
        cur_y -= 9.9

    # 3. SECTION TITLE
    section_y = 660
    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica-Bold", 8.2)
    c.drawString(left, section_y, config.get("service_heading", "PRODUCT CREATIVE DESIGN & VIDEO SERVICES"))

    c.setFillColor(COLOR_GRAY)
    c.setFont("Helvetica", 6.8)
    c.drawRightString(right, section_y, config.get("service_subheading", "Total Work Completed"))

    # 4. TABLE
    table_top = 650
    header_h = 22
    items = config.get("items", [])
    num_items = len(items)

    # Dynamic row height to gracefully adapt between 2 and 12 items
    if num_items <= 4:
        row_h = 28.0
    elif num_items <= 7:
        row_h = 19.5
    elif num_items <= 10:
        row_h = 17.0
    else:
        row_h = 15.5

    col_no_w = 26
    col_desc_w = 318.57
    col_qty_w = 32
    col_rate_w = 58
    col_amt_w = 70

    x_no = left
    x_desc = x_no + col_no_w
    x_qty = x_desc + col_desc_w
    x_rate = x_qty + col_qty_w
    x_amt = x_rate + col_rate_w

    # Header Background
    c.setFillColor(COLOR_HEADER_BG)
    c.rect(left, table_top - header_h, content_width, header_h, fill=1, stroke=0)

    # Header Borders
    c.setStrokeColor(COLOR_DARK)
    c.setLineWidth(0.65)
    c.line(left, table_top, right, table_top)

    c.setStrokeColor(COLOR_BORDER)
    c.setLineWidth(0.72)
    c.line(left, table_top - header_h, right, table_top - header_h)

    # Header Columns
    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica-Bold", 6.8)
    c.drawCentredString(x_no + col_no_w / 2, table_top - 14.5, "NO.")
    c.drawString(x_desc + 8, table_top - 14.5, "DESCRIPTION / DELIVERABLES")
    c.drawCentredString(x_qty + col_qty_w / 2, table_top - 14.5, "QTY")
    c.drawRightString(x_rate + col_rate_w - 8, table_top - 14.5, f"RATE ({currency})")
    c.drawRightString(right - 8, table_top - 14.5, f"AMOUNT ({currency})")

    # Data Rows
    total_amount = 0
    y_cursor = table_top - header_h

    for idx, item in enumerate(items):
        y_next = y_cursor - row_h
        c.setStrokeColor(COLOR_SUBTLE)
        c.setLineWidth(0.4)
        c.line(left, y_next, right, y_next)

        no_str = str(item.get("no", f"{idx+1:02d}"))
        desc = item.get("description", "")
        qty = item.get("qty", 1)
        rate = item.get("rate", 0)
        is_trial = item.get("is_trial", False)
        
        if is_trial:
            amt = 0
            rate_str = "0"
            amt_str = "0"
        else:
            amt = item.get("amount", qty * rate)
            rate_str = format_currency(rate)
            amt_str = format_currency(amt)
            total_amount += amt

        text_baseline = y_cursor - (row_h * 0.65)

        c.setFillColor(COLOR_GRAY)
        c.setFont("Helvetica", 7.2)
        c.drawCentredString(x_no + col_no_w / 2, text_baseline, no_str)

        c.setFillColor(COLOR_DARK)
        if is_trial:
            c.setFont("Helvetica-Bold", 7.4)
        else:
            c.setFont("Helvetica", 7.4)
        c.drawString(x_desc + 8, text_baseline, desc)

        c.setFont("Helvetica", 7.4)
        c.drawCentredString(x_qty + col_qty_w / 2, text_baseline, str(qty))

        if is_trial:
            c.setFont("Helvetica-Bold", 7.4)
            c.drawRightString(x_rate + col_rate_w - 8, text_baseline, "0")
            c.drawRightString(right - 8, text_baseline, "0")
        else:
            c.drawRightString(x_rate + col_rate_w - 8, text_baseline, rate_str)
            c.setFont("Helvetica-Bold", 7.4)
            c.drawRightString(right - 8, text_baseline, amt_str)

        y_cursor = y_next

    table_bottom = y_cursor

    # Vertical Column Lines
    c.setStrokeColor(COLOR_BORDER)
    c.setLineWidth(0.35)
    for vx in [x_desc, x_qty, x_rate, x_amt]:
        c.line(vx, table_top, vx, table_bottom)

    # TOTAL ROW
    total_h = 22
    total_bottom = table_bottom - total_h
    c.setFillColor(COLOR_TOTAL_BG)
    c.rect(left, total_bottom, content_width, total_h, fill=1, stroke=0)

    c.setStrokeColor(COLOR_DARK)
    c.setLineWidth(0.65)
    c.line(left, table_bottom, right, table_bottom)
    c.setLineWidth(0.9)
    c.line(left, total_bottom, right, total_bottom)

    c.setStrokeColor(COLOR_BORDER)
    c.setLineWidth(0.35)
    c.line(x_amt, table_bottom, x_amt, total_bottom)

    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica-Bold", 7.8)
    c.drawRightString(x_amt - 10, total_bottom + 6.8, f"TOTAL AMOUNT ({currency})")
    c.setFont("Helvetica-Bold", 9.0)
    c.drawRightString(right - 8, total_bottom + 6.8, format_currency(total_amount))

    # 5. PRICING NOTE BOX
    note_box_top = total_bottom - 14
    pricing_notes = config.get("pricing_notes", [])
    note_box_h = 16 + (len(pricing_notes) * 10)
    note_box_bottom = note_box_top - note_box_h

    c.setFillColor(COLOR_HEADER_BG)
    c.setStrokeColor(COLOR_BORDER)
    c.setLineWidth(0.45)
    c.rect(left, note_box_bottom, content_width, note_box_h, fill=1, stroke=1)

    c.setFillColor(COLOR_GRAY)
    c.setFont("Helvetica-Bold", 6.8)
    c.drawString(left + 11.3, note_box_top - 11.5, "PRICING NOTE")

    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica", 6.8)
    ny = note_box_top - 22.5
    for nl in pricing_notes:
        c.drawString(left + 11.3, ny, nl)
        ny -= 10.0

    # 6. TERMS & TURN AROUND
    terms_top = note_box_bottom - 16
    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica-Bold", 7.8)
    c.drawString(left, terms_top, "TERMS & TURN AROUND")

    c.setStrokeColor(COLOR_DARK)
    c.setLineWidth(0.55)
    c.line(left, terms_top - 8, right, terms_top - 8)

    terms = config.get("terms", [])
    ty = terms_top - 21
    c.setFont("Helvetica", 7.0)
    for t in terms:
        c.setFillColor(COLOR_GRAY)
        c.drawString(left + 5, ty, "•")
        c.setFillColor(COLOR_DARK)
        c.drawString(left + 14, ty, t)
        ty -= 15.0

    # 7. BANK DETAILS & SIGNATORY
    bank_top = ty - 8
    c.setStrokeColor(COLOR_DARK)
    c.setLineWidth(0.65)
    c.line(left, bank_top, right, bank_top)

    c.setStrokeColor(COLOR_BORDER)
    c.setLineWidth(0.45)
    c.line(331.65, bank_top, 331.65, bank_top - 84)

    # Bank Details
    bank = config.get("bank_details", {})
    c.setFillColor(COLOR_GRAY)
    c.setFont("Helvetica-Bold", 6.8)
    c.drawString(left, bank_top - 12, "BANK DETAILS")

    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica", 6.8)
    bank_lines = [
        f"Bank Name: {bank.get('bank_name', '')}",
        f"A/c No.: {bank.get('account_no', '')}",
        f"Branch: {bank.get('branch', '')}",
        f"IFSC: {bank.get('ifsc', '')}"
    ]
    by = bank_top - 24
    for bl in bank_lines:
        c.drawString(left, by, bl)
        by -= 11.5

    # Signatory
    sig = config.get("signatory", {})
    sig_x = 345.83
    c.setFillColor(COLOR_GRAY)
    c.setFont("Helvetica-Bold", 6.8)
    c.drawString(sig_x, bank_top - 12, sig.get("company_title", "FOR VANDANA CREATION"))

    sig_img = sig.get("signature_image_path", "")
    if sig_img and not os.path.isabs(sig_img):
        # Check relative to script dir first, then assets dir
        script_dir = os.path.dirname(os.path.abspath(__file__))
        cand1 = os.path.join(script_dir, sig_img)
        cand2 = os.path.join(script_dir, "assets", os.path.basename(sig_img))
        if os.path.exists(cand1):
            sig_img = cand1
        elif os.path.exists(cand2):
            sig_img = cand2

    if sig_img and os.path.exists(sig_img):
        c.drawImage(sig_img, 343.60, bank_top - 50, width=128.94, height=28.25, mask='auto')

    c.setFillColor(COLOR_GRAY)
    c.drawString(sig_x, bank_top - 56, "________________________")

    c.setFillColor(COLOR_DARK)
    c.setFont("Helvetica", 7.0)
    c.drawString(sig_x, bank_top - 70, sig.get("signatory_title", "Authorised Signatory"))

    # 8. FOOTER
    c.setFillColor(COLOR_GRAY)
    c.setFont("Helvetica", 6.2)
    c.drawCentredString(width / 2, 22, config.get("footer_text", "This is a Computer Generated Quotation"))

    c.save()
    return output_pdf_path

def render_preview_png(pdf_path, png_path=None):
    try:
        import fitz
        if png_path is None:
            png_path = os.path.splitext(pdf_path)[0] + "_preview.png"
        doc = fitz.open(pdf_path)
        pix = doc[0].get_pixmap(dpi=200)
        pix.save(png_path)
        return png_path
    except ImportError:
        return None

def main():
    parser = argparse.ArgumentParser(description="Quotation Generator — quotation-maker skill")
    parser.add_argument("--config", "-c", help="Path to JSON configuration file", default=None)
    parser.add_argument("--output", "-o", help="Output PDF file path", default=None)
    parser.add_argument("--preview", "-p", help="Generate PNG preview alongside PDF", action="store_true", default=True)
    parser.add_argument("--quotation-no", help="Override quotation number")
    parser.add_argument("--date", help="Override quotation date")
    parser.add_argument("--client-name", help="Override client name")
    parser.add_argument("--scan-folder", help="Auto-scan an output directory to build items")

    args = parser.parse_args()

    # Load base config
    if args.config and os.path.exists(args.config):
        with open(args.config, "r", encoding="utf-8") as fp:
            config = json.load(fp)
    else:
        config = DEFAULT_CONFIG.copy()

    # Overrides
    if args.quotation_no:
        config["quotation_no"] = args.quotation_no
    if args.date:
        config["date"] = args.date
    if args.client_name:
        config.setdefault("client", {})["name"] = args.client_name

    # Auto-scan folder mode
    if args.scan_folder and os.path.isdir(args.scan_folder):
        items = []
        files = sorted(os.listdir(args.scan_folder))
        # Find matching pairs
        videos = [f for f in files if f.endswith(('.mp4', '.mov'))]
        images = [f for f in files if f.endswith(('.png', '.jpg', '.jpeg'))]

        processed_images = set()
        item_no = 1

        for v in videos:
            base_v = os.path.splitext(v)[0]
            # Match image
            matching_img = None
            for img in images:
                base_img = os.path.splitext(img)[0]
                if base_img == base_v or base_img.replace("_Post", "").replace("_post", "") == base_v:
                    matching_img = img
                    break
            
            is_trial = "iron" in v.lower() or "trial" in v.lower()
            clean_title = base_v.replace("_", " ").replace("-", " ")
            
            if matching_img:
                processed_images.add(matching_img)
                desc = f"{clean_title} - Product Post and Video Included (300+1800)"
                rate = 0 if is_trial else 2100
            else:
                desc = f"{clean_title} - Video Creative"
                rate = 0 if is_trial else 1800
                
            items.append({
                "no": f"{item_no:02d}",
                "description": desc,
                "qty": 1,
                "rate": rate,
                "amount": 0 if is_trial else rate,
                "is_trial": is_trial
            })
            item_no += 1

        # Remaining standalone posts
        for img in images:
            if img not in processed_images:
                base_img = os.path.splitext(img)[0].replace("_", " ").replace("-", " ")
                items.append({
                    "no": f"{item_no:02d}",
                    "description": f"{base_img} - Creative Post",
                    "qty": 1,
                    "rate": 400,
                    "amount": 400,
                    "is_trial": False
                })
                item_no += 1

        if items:
            config["items"] = items

    output_pdf = args.output or "Quotation_Output.pdf"
    build_pdf(config, output_pdf)
    print(f"Quotation PDF generated: {output_pdf}")

    if args.preview:
        preview_path = render_preview_png(output_pdf)
        if preview_path:
            print(f"Preview PNG generated: {preview_path}")

if __name__ == "__main__":
    main()
