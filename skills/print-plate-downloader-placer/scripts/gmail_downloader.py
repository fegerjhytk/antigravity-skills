import os, sys, json, time, argparse, glob, hashlib, urllib.request, urllib.error
from datetime import datetime

sys.stdout.reconfigure(encoding='utf-8')

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SKILL_DIR = os.path.dirname(SCRIPT_DIR)
CONFIG_FILE = os.path.join(SKILL_DIR, 'config.json')

def load_config():
    if os.path.exists(CONFIG_FILE):
        with open(CONFIG_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}

def get_sync_state_file():
    cfg = load_config()
    fname = cfg.get('sync_state_file', 'account_sync_state.json')
    return os.path.join(SKILL_DIR, fname)

def load_sync_state():
    state_file = get_sync_state_file()
    if os.path.exists(state_file):
        try:
            with open(state_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"! Warning: Failed to read sync state file ({e}). Starting fresh.")
    return {"accounts": {}}

def get_account_state(account_id):
    state = load_sync_state()
    accounts = state.get("accounts", {})
    return accounts.get(account_id, {
        "last_download_date": None,
        "last_completed_timestamp": None,
        "downloaded_files_count": 0,
        "last_run_status": "none",
        "history": [],
        "downloaded_hashes": []
    })

def save_account_state(account_id, new_date, new_timestamp, new_files_count=0, new_hashes=None, status="completed", note=""):
    state = load_sync_state()
    if "accounts" not in state:
        state["accounts"] = {}
        
    acc = state["accounts"].get(account_id, {
        "last_download_date": None,
        "last_completed_timestamp": None,
        "downloaded_files_count": 0,
        "history": [],
        "downloaded_hashes": []
    })
    
    acc["last_download_date"] = new_date
    acc["last_completed_timestamp"] = new_timestamp
    acc["last_run_status"] = status
    acc["downloaded_files_count"] = acc.get("downloaded_files_count", 0) + new_files_count
    
    if new_hashes:
        existing_hashes = set(acc.get("downloaded_hashes", []))
        existing_hashes.update(new_hashes)
        acc["downloaded_hashes"] = sorted(list(existing_hashes))
        
    if "history" not in acc:
        acc["history"] = []
        
    acc["history"].append({
        "run_timestamp": new_timestamp,
        "completed_date": new_date,
        "files_count": new_files_count,
        "status": status,
        "note": note
    })
    
    state["accounts"][account_id] = acc
    state_file = get_sync_state_file()
    with open(state_file, 'w', encoding='utf-8') as f:
        json.dump(state, f, indent=2)
    return acc

def compute_sha256(filepath):
    h = hashlib.sha256()
    with open(filepath, 'rb') as f:
        while chunk := f.read(65536):
            h.update(chunk)
    return h.hexdigest()

def build_gmail_query(account_id, base_query=None, override_after=None):
    """
    Build date-filtered Gmail query specifically for the account.
    In Gmail:
      after:YYYY/MM/DD matches messages received STRICTLY AFTER midnight of that date,
      which starts ingestion exactly from the next day onwards!
    """
    cfg = load_config()
    default_query = cfg.get('gmail_default_query', 'has:attachment filename:pdf (from:krishnagraphic1982@gmail.com OR from:aonectp2025@gmail.com OR "Krishna Graphics" OR "Vandana Creation" OR "Pharma")')
    base = base_query or default_query
    
    after_date = override_after
    if not after_date:
        acc_state = get_account_state(account_id)
        after_date = acc_state.get('last_download_date')
        
    query_parts = []
    
    if after_date:
        # Standardize YYYY/MM/DD for Gmail search
        formatted_date = after_date.replace('-', '/')
        query_parts.append(f"after:{formatted_date}")
        
    query_parts.append(base)
    return " ".join(query_parts), after_date

def verify_staging_downloads(staging_dir, account_id=None, timeout_sec=60):
    """Wait for all active downloads to complete, deduplicate against sync history, and produce manifest."""
    print(f"Monitoring staging directory: {staging_dir}")
    start = time.time()
    while time.time() - start < timeout_sec:
        cr_files = glob.glob(os.path.join(staging_dir, '**', '*.crdownload'), recursive=True)
        part_files = glob.glob(os.path.join(staging_dir, '**', '*.part'), recursive=True)
        if not cr_files and not part_files:
            break
        print(f"Waiting for {len(cr_files) + len(part_files)} pending download(s)...")
        time.sleep(2)
        
    # Gather downloaded PDFs
    pdfs = glob.glob(os.path.join(staging_dir, '**', '*.pdf'), recursive=True)
    manifest = []
    corrupted = []
    duplicates = []
    
    known_hashes = set()
    if account_id:
        acc_state = get_account_state(account_id)
        known_hashes = set(acc_state.get('downloaded_hashes', []))
    
    for p in pdfs:
        size = os.path.getsize(p)
        if size == 0:
            corrupted.append(p)
        else:
            file_hash = compute_sha256(p)
            is_dup = file_hash in known_hashes
            if is_dup:
                duplicates.append(p)
                
            manifest.append({
                'filename': os.path.basename(p),
                'path': p,
                'size_bytes': size,
                'size_mb': round(size / (1024 * 1024), 2),
                'sha256': file_hash,
                'is_duplicate': is_dup,
                'downloaded_at': datetime.fromtimestamp(os.path.getmtime(p)).strftime('%Y-%m-%d %H:%M:%S')
            })
            
    manifest_path = os.path.join(staging_dir, 'download_manifest.json')
    with open(manifest_path, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, indent=2)
        
    print(f"\nDownload Verification Complete:")
    print(f"  • Total PDF proofs in staging: {len(manifest)}")
    print(f"  • New unique files:            {len(manifest) - len(duplicates) - len(corrupted)}")
    print(f"  • Existing duplicates skipped: {len(duplicates)}")
    print(f"  • Corrupted (0-byte) files:    {len(corrupted)}")
    print(f"  • Manifest saved to:           {manifest_path}")
    
    return manifest, corrupted, duplicates

def check_chrome_cdp(port=9222):
    """Check if Chrome is running with remote debugging enabled."""
    url = f"http://localhost:{port}/json/version"
    try:
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req, timeout=2) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            return True, data
    except Exception as e:
        return False, str(e)

def main():
    parser = argparse.ArgumentParser(description="Gmail Date-wise CTP Plate Proof Downloader (Account-Scoped Sync)")
    parser.add_argument('--account', type=str, help="Gmail account ID to scope download watermark (default: from config)")
    parser.add_argument('--query', type=str, help="Base Gmail search query for plate proof emails")
    parser.add_argument('--output-dir', type=str, help="Staging directory to save downloaded PDFs")
    parser.add_argument('--after', type=str, help="Explicit starting date override (YYYY-MM-DD or YYYY/MM/DD)")
    parser.add_argument('--status', action='store_true', help="Show current sync state and last completed download watermark")
    parser.add_argument('--verify-only', action='store_true', help="Only verify existing downloads in staging dir")
    parser.add_argument('--complete-sync', action='store_true', help="Update last completed download watermark to today's date")
    parser.add_argument('--dry-run', action='store_true', help="Check Chrome CDP connection and query without downloading")
    args = parser.parse_args()

    cfg = load_config()
    account_id = args.account or cfg.get('default_account', 'vandanacreationoffsetprnt@gmail.com')
    staging_dir = args.output_dir or cfg.get('staging_dir', r"C:\Users\DEEP\Desktop\Krishna_Graphics_PDFs")
    port = cfg.get('chrome_debugging_port', 9222)
    
    # Status display
    if args.status:
        acc_state = get_account_state(account_id)
        print("=== Print Plate Downloader Sync State ===")
        print(f"Target Gmail Account:     {account_id}")
        print(f"Last Completed Date:      {acc_state.get('last_download_date', 'Never')}")
        print(f"Last Completed Timestamp: {acc_state.get('last_completed_timestamp', 'Never')}")
        print(f"Last Run Status:          {acc_state.get('last_run_status', 'None')}")
        print(f"Total Downloaded Count:   {acc_state.get('downloaded_files_count', 0)}")
        print(f"Tracked File Hashes:      {len(acc_state.get('downloaded_hashes', []))}")
        
        next_start = "Tomorrow onwards" if acc_state.get('last_download_date') else "All history"
        print(f"Next Run Downloads From:  {next_start} (after:{acc_state.get('last_download_date', 'None')})")
        
        query, after_date = build_gmail_query(account_id)
        print(f"\nConstructed Gmail Query:  {query}")
        return

    # Manual sync update
    if args.complete_sync:
        today_str = datetime.now().strftime('%Y-%m-%d')
        now_ts = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        save_account_state(account_id, today_str, now_ts, status="completed", note="Manual sync completion trigger")
        print(f"✓ Updated sync state for {account_id}:")
        print(f"  Last Download Date:      {today_str}")
        print(f"  Last Completed Time:     {now_ts}")
        return

    os.makedirs(staging_dir, exist_ok=True)

    if args.verify_only:
        verify_staging_downloads(staging_dir, account_id)
        return

    # Build date-filtered query
    query, after_date = build_gmail_query(account_id, args.query, args.after)

    print("=== Gmail Plate Proof Ingestion ===")
    print(f"Target Gmail Account:     {account_id}")
    print(f"Last Sync Date Watermark: {after_date or 'None (All time)'}")
    print(f"Next Ingestion Starts:    From {after_date} onwards (next day)")
    print(f"Constructed Query:        {query}")
    print(f"Staging Directory:        {staging_dir}")
    
    # Check Chrome CDP status
    cdp_active, cdp_info = check_chrome_cdp(port)
    if cdp_active:
        print(f"✓ Chrome debugging port {port} active: {cdp_info.get('Browser', 'Chrome')}")
    else:
        print(f"! Note: Chrome debugging port {port} not currently listening ({cdp_info}).")
        print("  If downloading via Chrome DevTools MCP, trigger downloads from the active tab.")
        print(f"  Target account active session: {account_id}")

    if args.dry_run:
        print("\n[Dry Run] Query and sync state verified. Exiting without modifying files.")
        return

    # Verify staging directory contents and produce manifest
    manifest, corrupted, duplicates = verify_staging_downloads(staging_dir, account_id)
    
    # When completed, update watermark if new files were processed
    valid_new_files = [m for m in manifest if not m['is_duplicate'] and m['path'] not in corrupted]
    if valid_new_files:
        today_str = datetime.now().strftime('%Y-%m-%d')
        now_ts = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        new_hashes = [m['sha256'] for m in valid_new_files]
        save_account_state(
            account_id, 
            today_str, 
            now_ts, 
            new_files_count=len(valid_new_files), 
            new_hashes=new_hashes, 
            status="completed", 
            note=f"Downloaded and verified {len(valid_new_files)} new proofs."
        )
        print(f"\n✓ Updated watermark for {account_id} to {today_str} ({now_ts})")

if __name__ == '__main__':
    main()
