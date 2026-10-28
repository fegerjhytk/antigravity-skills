import os, sys, json, re, glob, argparse, shutil, hashlib, csv, subprocess
from datetime import datetime

sys.stdout.reconfigure(encoding='utf-8')

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SKILL_DIR = os.path.dirname(SCRIPT_DIR)
CONFIG_FILE = os.path.join(SKILL_DIR, 'config.json')
MAPPINGS_FILE = os.path.join(SKILL_DIR, 'brand_mappings.json')

# Import sync helpers from gmail_downloader
try:
    from gmail_downloader import get_account_state, save_account_state, build_gmail_query, get_sync_state_file
except ImportError:
    sys.path.append(SCRIPT_DIR)
    from gmail_downloader import get_account_state, save_account_state, build_gmail_query, get_sync_state_file

def load_config():
    if os.path.exists(CONFIG_FILE):
        with open(CONFIG_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}

def load_brand_mappings():
    if os.path.exists(MAPPINGS_FILE):
        with open(MAPPINGS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f).get('rules', [])
    return []

def compute_sha256(filepath):
    h = hashlib.sha256()
    with open(filepath, 'rb') as f:
        while chunk := f.read(65536):
            h.update(chunk)
    return h.hexdigest()

# -------------------------------------------------------------
# 1. GMAIL DOWNLOAD TRIGGER & SYNC
# -------------------------------------------------------------
def cmd_download(args):
    """Trigger date-filtered incremental download for target Gmail account."""
    cfg = load_config()
    account_id = getattr(args, 'account', None) or cfg.get('default_account', 'vandanacreationoffsetprnt@gmail.com')
    staging_dir = getattr(args, 'output_dir', None) or cfg.get('staging_dir', r"C:\Users\DEEP\Desktop\Krishna_Graphics_PDFs")
    python_bin = cfg.get('python_executable', sys.executable)
    downloader_script = os.path.join(SCRIPT_DIR, 'gmail_downloader.py')
    
    cmd = [python_bin, downloader_script, "--account", account_id, "--output-dir", staging_dir]
    if getattr(args, 'dry_run', False):
        cmd.append("--dry-run")
    if getattr(args, 'verify_only', False):
        cmd.append("--verify-only")
    if getattr(args, 'after', None):
        cmd.extend(["--after", args.after])
        
    print(f"Executing Gmail downloader for account: {account_id}")
    subprocess.run(cmd)

def cmd_sync_status(args):
    """Display the incremental watermark sync state for the target account."""
    cfg = load_config()
    account_id = getattr(args, 'account', None) or cfg.get('default_account', 'vandanacreationoffsetprnt@gmail.com')
    acc_state = get_account_state(account_id)
    
    print("=== Print Plate Downloader Sync State ===")
    print(f"Target Gmail Account:     {account_id}")
    print(f"Last Download Date:       {acc_state.get('last_download_date', 'Never')}")
    print(f"Last Completed Time:      {acc_state.get('last_completed_timestamp', 'Never')}")
    print(f"Last Run Status:          {acc_state.get('last_run_status', 'None')}")
    print(f"Cumulative Proofs Placed: {acc_state.get('downloaded_files_count', 0)}")
    print(f"Tracked Hashes:           {len(acc_state.get('downloaded_hashes', []))}")
    
    query, after_date = build_gmail_query(account_id)
    print(f"\nNext Incremental Start:   From {after_date} onwards (next day)")
    print(f"Next Ingestion Query:     {query}")

# -------------------------------------------------------------
# 2. TIMESTAMP EXTRACTION & RENAMING
# -------------------------------------------------------------
def parse_pdf_timestamp(pdf_path):
    """Extract internal PDF creation/modification date from metadata."""
    try:
        import pypdf
        reader = pypdf.PdfReader(pdf_path)
        meta = reader.metadata or {}
        raw_date = meta.get('/CreationDate') or meta.get('/ModDate')
        
        if raw_date:
            # Format: D:YYYYMMDDHHmmSS...
            s = str(raw_date).replace("D:", "").replace("'", "")
            m = re.match(r'^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})', s)
            if m:
                year, month, day, hour, minute = m.groups()
                return f"{year}-{month}-{day}_{hour}.{minute}", f"{year}-{month}-{day} {hour}:{minute}:00"
    except Exception:
        pass
        
    # Fallback to filesystem mtime
    mtime = os.path.getmtime(pdf_path)
    dt = datetime.fromtimestamp(mtime)
    return dt.strftime('%Y-%m-%d_%H.%M'), dt.strftime('%Y-%m-%d %H:%M:%S')

def cmd_timestamp_rename(args):
    cfg = load_config()
    staging_dir = args.input_dir or cfg.get('staging_dir', r"C:\Users\DEEP\Desktop\Krishna_Graphics_PDFs")
    
    pdfs = glob.glob(os.path.join(staging_dir, '**', '*.pdf'), recursive=True)
    print(f"Processing {len(pdfs)} PDFs in staging directory: {staging_dir}\n")
    
    audit_records = []
    renamed_count = 0
    
    for p in sorted(pdfs):
        fname = os.path.basename(p)
        parent = os.path.dirname(p)
        
        # Check if already timestamped [YYYY-MM-DD_HH.mm]
        if re.match(r'^\[\d{4}-\d{2}-\d{2}_\d{2}\.\d{2}\]', fname):
            audit_records.append({
                'old_fn': fname,
                'new_fn': fname,
                'path': p,
                'status': 'Already timestamped'
            })
            continue
            
        time_tag, full_ts = parse_pdf_timestamp(p)
        clean_name = fname
        # Remove any leading test tags
        clean_name = re.sub(r'^\d+\.\s*', '', clean_name)
        new_name = f"[{time_tag}] {clean_name}"
        target_path = os.path.join(parent, new_name)
        
        # Avoid collision
        if os.path.exists(target_path) and target_path != p:
            new_name = f"[{time_tag}] {clean_name} (Review Duplicate)"
            target_path = os.path.join(parent, new_name)
            
        try:
            os.rename(p, target_path)
            renamed_count += 1
            audit_records.append({
                'old_fn': fname,
                'new_fn': new_name,
                'old_path': p,
                'new_path': target_path,
                'timestamp': full_ts,
                'status': 'Renamed'
            })
            print(f"✓ {fname} -> {new_name}")
        except Exception as e:
            print(f"✗ Failed to rename {fname}: {e}")
            audit_records.append({
                'old_fn': fname,
                'error': str(e),
                'status': 'Error'
            })
            
    # Save rename audit log
    audit_path = os.path.join(staging_dir, 'rename_audit.json')
    with open(audit_path, 'w', encoding='utf-8') as f:
        json.dump(audit_records, f, indent=2)
        
    print(f"\nRenaming complete. {renamed_count} files renamed. Audit log saved to {audit_path}")

# -------------------------------------------------------------
# 3. PRODUCTION ARTWORK INDEXING
# -------------------------------------------------------------
def cmd_index_artwork(args):
    cfg = load_config()
    work_dir = args.work_dir or cfg.get('production_drive', r"E:\Work")
    index_file = os.path.join(SKILL_DIR, 'artwork_index.json')
    
    print(f"Scanning {work_dir} for CorelDraw (.cdr) and Illustrator (.ai) files...")
    
    extensions = ('*.cdr', '*.ai')
    records = []
    
    for ext in extensions:
        matches = glob.glob(os.path.join(work_dir, '**', ext), recursive=True)
        for m in matches:
            fname = os.path.basename(m)
            folder = os.path.dirname(m)
            rel_folder = os.path.relpath(folder, work_dir)
            
            # Extract 4-5 digit Job ID
            job_ids = re.findall(r'\b\d{4,5}\b', fname)
            
            records.append({
                'filename': fname,
                'folder': folder,
                'relative_folder': rel_folder,
                'path': m,
                'job_ids': job_ids,
                'ext': os.path.splitext(fname)[1].lower()
            })
            
    print(f"Indexed {len(records)} artwork source files across {work_dir}.")
    with open(index_file, 'w', encoding='utf-8') as f:
        json.dump(records, f, indent=2)
    print(f"Artwork index saved to {index_file}")

# -------------------------------------------------------------
# 4. FUZZY MATCHING & PLACEMENT PLANNING
# -------------------------------------------------------------
def cmd_match(args):
    cfg = load_config()
    staging_dir = args.input_dir or cfg.get('staging_dir', r"C:\Users\DEEP\Desktop\Krishna_Graphics_PDFs")
    work_dir = args.work_dir or cfg.get('production_drive', r"E:\Work")
    index_file = os.path.join(SKILL_DIR, 'artwork_index.json')
    mappings = load_brand_mappings()
    
    if not os.path.exists(index_file):
        print("Artwork index not found. Running index-artwork first...")
        cmd_index_artwork(args)
        
    with open(index_file, 'r', encoding='utf-8') as f:
        artwork_index = json.load(f)
        
    pdfs = glob.glob(os.path.join(staging_dir, '**', '*.pdf'), recursive=True)
    print(f"Matching {len(pdfs)} proof PDFs against artwork repository...\n")
    
    placement_plan = []
    unmatched = []
    
    for pdf_path in sorted(pdfs):
        fname = os.path.basename(pdf_path)
        clean_name = re.sub(r'^\[\d{4}-\d{2}-\d{2}_\d{2}\.\d{2}\]\s*', '', fname)
        matched_target = None
        match_strategy = None
        
        # Strategy 1: Check Brand Mappings
        for rule in mappings:
            keywords = rule.get('keywords', rule.get('aliases', []))
            target_sub = rule.get('target_relative_path', rule.get('target_folder_pattern', ''))
            
            matched_kw = None
            for kw in keywords:
                if re.search(r'\b' + re.escape(kw) + r'\b', clean_name, re.IGNORECASE):
                    matched_kw = kw
                    break
                    
            if matched_kw:
                cand = os.path.join(work_dir, target_sub)
                if os.path.exists(cand):
                    matched_target = cand
                    brand_label = rule.get('brand_name', matched_kw)
                    match_strategy = f"Brand Mapping Rule: '{brand_label}' via keyword '{matched_kw}'"
                    break
                    
        # Strategy 2: Match by Job ID (4-5 digits, ignoring timestamp)
        if not matched_target:
            job_ids = re.findall(r'\b\d{4,5}\b', clean_name)
            for jid in job_ids:
                matches = [art for art in artwork_index if jid in art.get('numbers', art.get('job_ids', []))]
                if matches:
                    # Prioritize newer financial year folder (2026-27 over 2025-26)
                    matches.sort(key=lambda a: (
                        3 if '2026-27' in a.get('directory', '') else
                        2 if '2025-26' in a.get('directory', '') else
                        1 if '2024-25' in a.get('directory', '') else 0
                    ), reverse=True)
                    matched_target = matches[0].get('directory', matches[0].get('folder', ''))
                    match_strategy = f"Job ID Match: #{jid} (beside {matches[0]['filename']})"
                    break
                    
        # Strategy 3: Folder Name Heuristics in E:\Work
        if not matched_target:
            clean_tokens = [w for w in re.split(r'\W+', clean_name) if len(w) > 3 and not w.isdigit()]
            matching_arts = []
            for art in artwork_index:
                rel = art.get('relative_dir', art.get('relative_folder', '')).lower()
                if any(t.lower() in rel for t in clean_tokens if t.lower() not in ['vandana', 'creation', 'pharma', 'carton', 'plate', 'check', 'round']):
                    matching_arts.append(art)
                    
            if matching_arts:
                # Prioritize newer financial year folder (2026-27 over 2025-26)
                matching_arts.sort(key=lambda a: (
                    3 if '2026-27' in a.get('directory', '') else
                    2 if '2025-26' in a.get('directory', '') else
                    1 if '2024-25' in a.get('directory', '') else 0
                ), reverse=True)
                matched_target = matching_arts[0].get('directory', matching_arts[0].get('folder', ''))
                match_strategy = f"Folder Name Heuristic (beside {matching_arts[0]['filename']})"
                    
        if matched_target:
            placement_plan.append({
                'proof_filename': fname,
                'proof_path': pdf_path,
                'target_directory': matched_target,
                'strategy': match_strategy
            })
        else:
            unmatched.append({
                'proof_filename': fname,
                'proof_path': pdf_path
            })
            
    print(f"Matching Results:")
    print(f"  • Successfully Matched: {len(placement_plan)}")
    print(f"  • Unmatched Proofs:     {len(unmatched)}")
    
    plan_file = os.path.join(staging_dir, 'placement_plan.json')
    with open(plan_file, 'w', encoding='utf-8') as f:
        json.dump(placement_plan, f, indent=2)
    print(f"Placement plan written to {plan_file}")
    
    if unmatched:
        unmatched_file = os.path.join(staging_dir, 'unmatched_proofs.json')
        with open(unmatched_file, 'w', encoding='utf-8') as f:
            json.dump(unmatched, f, indent=2)
        print(f"! Warning: {len(unmatched)} unmatched proofs written to {unmatched_file}")

# -------------------------------------------------------------
# 5. EXECUTE PLACEMENT & AUTO-UPDATE WATERMARK
# -------------------------------------------------------------
def cmd_organize(args):
    cfg = load_config()
    staging_dir = args.input_dir or cfg.get('staging_dir', r"C:\Users\DEEP\Desktop\Krishna_Graphics_PDFs")
    mode = args.mode or cfg.get('default_placement_mode', 'direct')
    subfolder_name = args.subfolder or cfg.get('subfolder_name', 'Pharma Files')
    account_id = getattr(args, 'account', None) or cfg.get('default_account', 'vandanacreationoffsetprnt@gmail.com')
    
    plan_file = os.path.join(staging_dir, 'placement_plan.json')
    if not os.path.exists(plan_file):
        print("Placement plan not found. Running match first...")
        cmd_match(args)
        
    with open(plan_file, 'r', encoding='utf-8') as f:
        plan = json.load(f)
        
    print(f"Executing placement for {len(plan)} files (Mode: {mode})...\n")
    placed_count = 0
    unique_folders = set()
    placed_hashes = []
    
    for item in plan:
        src = item['proof_path']
        if not os.path.exists(src):
            print(f"! Source file already moved: {src}")
            continue
            
        target_dir = item['target_directory']
        if mode == 'subfolder':
            target_dir = os.path.join(target_dir, subfolder_name)
            
        os.makedirs(target_dir, exist_ok=True)
        dst = os.path.join(target_dir, item['proof_filename'])
        
        try:
            file_h = compute_sha256(src)
            placed_hashes.append(file_h)
        except Exception:
            pass
            
        shutil.move(src, dst)
        placed_count += 1
        unique_folders.add(target_dir)
        print(f"✓ Placed: {item['proof_filename']} -> {target_dir}")

    # Clean empty directories in staging
    cleaned_dirs = 0
    for root, dirs, files in os.walk(staging_dir, topdown=False):
        if root == staging_dir: continue
        if not os.listdir(root):
            os.rmdir(root)
            cleaned_dirs += 1
            
    print(f"\nOrganization Complete:")
    print(f"  • Files Placed:      {placed_count}")
    print(f"  • Folders Populated: {len(unique_folders)}")
    print(f"  • Staging Cleaned:   {cleaned_dirs} empty subfolders removed")
    
    # Save target folders list for tabbed explorer
    tabs_list_file = os.path.join(SKILL_DIR, 'recent_folders.json')
    with open(tabs_list_file, 'w', encoding='utf-8') as f:
        json.dump(sorted(list(unique_folders)), f, indent=2)

    # Automatically update sync watermark when placement completes!
    if placed_count > 0:
        today_str = datetime.now().strftime('%Y-%m-%d')
        now_ts = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        save_account_state(
            account_id,
            today_str,
            now_ts,
            new_files_count=placed_count,
            new_hashes=placed_hashes,
            status="completed",
            note=f"Successfully organized {placed_count} proofs into production beside source artwork."
        )
        print(f"\n✓ Updated watermark for account '{account_id}':")
        print(f"  • Last Completed Date: {today_str}")
        print(f"  • Timestamp:           {now_ts}")
        print(f"  • Next run starts from: Tomorrow onwards (after:{today_str})")

# -------------------------------------------------------------
# 6. OPEN FILE EXPLORER TABS
# -------------------------------------------------------------
def cmd_open_tabs(args):
    tabs_list_file = os.path.join(SKILL_DIR, 'recent_folders.json')
    ps_script = os.path.join(SCRIPT_DIR, 'open_explorer_tabs.ps1')
    
    if not os.path.exists(tabs_list_file):
        print(f"Recent folders list not found: {tabs_list_file}")
        return
        
    cmd = ["powershell.exe", "-ExecutionPolicy", "Bypass", "-File", ps_script, "-JsonFile", tabs_list_file]
    print("Launching single-window tabbed File Explorer via PowerShell...")
    subprocess.run(cmd)

# -------------------------------------------------------------
# 7. AUDIT & RECONCILIATION
# -------------------------------------------------------------
def cmd_audit(args):
    cfg = load_config()
    staging_dir = args.input_dir or cfg.get('staging_dir', r"C:\Users\DEEP\Desktop\Krishna_Graphics_PDFs")
    work_dir = args.work_dir or cfg.get('production_drive', r"E:\Work")
    manifest_path = getattr(args, 'manifest', None)
    
    if not manifest_path:
        for candidate in ['rename_audit.json', 'download_manifest.json', 'placement_plan.json']:
            cand_p = os.path.join(staging_dir, candidate)
            if os.path.exists(cand_p):
                manifest_path = cand_p
                break
                
    if not manifest_path or not os.path.exists(manifest_path):
        print(f"Audit manifest not found in {staging_dir}. (Provide --manifest <path> to specify)")
        return
        
    with open(manifest_path, 'r', encoding='utf-8') as f:
        audit_data = json.load(f)
        
    # Check all files on E:\Work
    print(f"Auditing {len(audit_data)} files against {work_dir}...")
    found = 0
    missing = []
    
    for item in audit_data:
        target_fn = item.get('new_fn') or item.get('proof_filename') or item.get('filename')
        if not target_fn: continue
        # search work dir
        matches = glob.glob(os.path.join(work_dir, '**', target_fn), recursive=True)
        if matches:
            found += 1
        else:
            missing.append(target_fn)
            
    print(f"\nAudit Summary:")
    print(f"  • Total Tracked Proofs: {len(audit_data)}")
    print(f"  • Verified in Production: {found}")
    print(f"  • Missing / Unresolved:   {len(missing)}")
    if missing:
        for m in missing:
            print(f"    - {m}")
    else:
        print("✓ All plate proofs are 100% accounted for!")

def main():
    parser = argparse.ArgumentParser(description="Print Plate Downloader & Placer Orchestrator")
    subparsers = parser.add_subparsers(dest='command', help='Pipeline stage')

    # download
    p_dl = subparsers.add_parser('download', help='Run date-filtered Gmail proof downloader for target account')
    p_dl.add_argument('--account', type=str, help='Gmail account ID')
    p_dl.add_argument('--output-dir', type=str, help='Staging directory')
    p_dl.add_argument('--after', type=str, help='Starting date override (YYYY-MM-DD)')
    p_dl.add_argument('--dry-run', action='store_true', help='Test query and connection without downloading')
    p_dl.add_argument('--verify-only', action='store_true', help='Only verify staging downloads')

    # sync-status
    p_status = subparsers.add_parser('sync-status', help='View watermark sync state for Gmail account')
    p_status.add_argument('--account', type=str, help='Gmail account ID')

    # timestamp-rename
    p_rename = subparsers.add_parser('timestamp-rename', help='Extract internal RIP timestamp and rename PDFs')
    p_rename.add_argument('--input-dir', type=str, help='Staging directory')

    # index-artwork
    p_index = subparsers.add_parser('index-artwork', help=r'Scan E:\Work and index CorelDraw (.cdr) and Illustrator (.ai) files')
    p_index.add_argument('--work-dir', type=str, help='Production drive')

    # match
    p_match = subparsers.add_parser('match', help='Match proof PDFs to source artwork')
    p_match.add_argument('--input-dir', type=str, help='Staging directory')
    p_match.add_argument('--work-dir', type=str, help='Production drive')

    # organize
    p_org = subparsers.add_parser('organize', help='Place proofs in target folders')
    p_org.add_argument('--input-dir', type=str, help='Staging directory')
    p_org.add_argument('--mode', choices=['direct', 'subfolder'], default='direct', help='Placement mode (default: direct beside artwork)')
    p_org.add_argument('--subfolder', type=str, default='Pharma Files', help='Subfolder name if using subfolder mode')
    p_org.add_argument('--account', type=str, help='Gmail account ID to update sync state')

    # open-tabs
    p_tabs = subparsers.add_parser('open-tabs', help='Open all target project folders as tabs in a single File Explorer window')

    # audit
    p_audit = subparsers.add_parser('audit', help='Verify zero missing proofs and produce audit report')
    p_audit.add_argument('--input-dir', type=str, help='Staging directory')
    p_audit.add_argument('--work-dir', type=str, help='Production drive')
    p_audit.add_argument('--manifest', type=str, help='Explicit path to audit manifest JSON')

    args = parser.parse_args()
    if not args.command:
        parser.print_help()
        return

    if args.command == 'download':
        cmd_download(args)
    elif args.command == 'sync-status':
        cmd_sync_status(args)
    elif args.command == 'timestamp-rename':
        cmd_timestamp_rename(args)
    elif args.command == 'index-artwork':
        cmd_index_artwork(args)
    elif args.command == 'match':
        cmd_match(args)
    elif args.command == 'organize':
        cmd_organize(args)
    elif args.command == 'open-tabs':
        cmd_open_tabs(args)
    elif args.command == 'audit':
        cmd_audit(args)

if __name__ == '__main__':
    main()
