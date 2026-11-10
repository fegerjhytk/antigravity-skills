#!/usr/bin/env python3
"""
Google Flow MCP Integration for Faceless Shorts.
Enables generative video (Omni 1.1 Flash / Veo) and image (Nano Banana 2.1) creation
with prompt templates from the Master Guide.
"""

import json
import sys
from pathlib import Path

def create_flow_job_spec(prompt: str, media_type: str = "video", aspect_ratio: str = "9:16"):
    spec = {
        "media_type": media_type,
        "aspect_ratio": aspect_ratio,
        "prompt": prompt,
        "download_dir": "/Users/admin/Downloads"
    }
    if media_type == "video":
        spec.update({
            "model": "Omni 1.1 Flash",
            "resolution": "360p",
            "duration": "10s",
            "count": 1,
            "mode": "ingredients"
        })
    elif media_type == "image":
        spec.update({
            "model": "Nano Banana 2.1",
            "count": 4
        })
    return spec

if __name__ == "__main__":
    print("Google Flow MCP Integration Module initialized.")
