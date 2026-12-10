#!/usr/bin/env python3
"""
AI Fieldnotes Unified Local Workbench CLI & Live Local Lab Execution Bridge (zero dependencies).

Usage:
  python3 workbench.py serve [port]   # Start local workbench server WITH live /api/run-stage & /api/run-benchmark
  python3 workbench.py test           # Run all 20 unittest suites & 15 nano-* CLI labs
  python3 workbench.py bench          # Run the 6-harness cross-product stress benchmark
  python3 workbench.py check          # Run full site integrity, link & catalog verification
  python3 workbench.py build-index    # Rebuild assets/search-index.js & assets/checkpoints-index.js
  python3 workbench.py all            # Run test + bench + check end-to-end
"""
from __future__ import annotations

import glob
import html
import http.server
import json
import os
import re
import shutil
import socketserver
import subprocess
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent

VALID_HARNESSES = {"pi", "opencode", "cline", "codex", "goose", "openhands"}
NANO_SCRIPTS = {
    "pi": "courses/pi/labs/nano-pi/nano_pi.py",
    "opencode": "courses/opencode/labs/nano-opencode/nano_opencode.py",
    "cline": "courses/cline/labs/nano-cline/nano_cline.py",
    "codex": "courses/codex/labs/nano-codex/nano_codex.py",
    "goose": "courses/goose/labs/nano-goose/nano_goose.py",
    "openhands": "courses/openhands/labs/nano-openhands/nano_openhands.py",
    "eval": "courses/eval-observability/labs/nano-eval/nano_eval.py",
    "memory": "courses/context-memory/labs/nano-memory/nano_memory.py",
    "rlvr": "courses/post-training/labs/nano-rlvr/nano_rlvr.py",
    "gui-agent": "courses/computer-use/labs/nano-gui-agent/nano_gui_agent.py",
    "voice-agent": "courses/voice-edge-ai/labs/nano-voice-agent/nano_voice_agent.py",
    "durable": "courses/durable-multi-agent/labs/nano-durable/nano_durable.py",
    "kernel": "courses/hardware-kernels/labs/nano-kernel/nano_kernel.py",
    "pretrain": "courses/pretraining-multimodal/labs/nano-pretrain/nano_pretrain.py",
    "product-ux": "courses/ai-product-ux/labs/nano-product-ux/nano_product_ux.py",
}
VALID_STAGES = {"s01", "s02", "s03", "s04", "s05", "s06", "all"}

UNITTEST_DIRS = [
    "courses/dsh/comparisons",
    "courses/pi/labs/nano-pi",
    "courses/opencode/labs/nano-opencode",
    "courses/cline/labs/nano-cline",
    "courses/codex/labs/nano-codex",
    "courses/goose/labs/nano-goose",
    "courses/openhands/labs/nano-openhands",
    "courses/knowledge-base/labs/hybrid-rag-eval",
    "courses/agent-platforms/labs/minimal-mcp-server",
    "courses/model-deployment/labs/flash-deploy-kit",
    "courses/eval-observability/labs/nano-eval",
    "courses/context-memory/labs/nano-memory",
    "courses/post-training/labs/nano-rlvr",
    "courses/computer-use/labs/nano-gui-agent",
    "courses/voice-edge-ai/labs/nano-voice-agent",
    "courses/durable-multi-agent/labs/nano-durable",
    "courses/hardware-kernels/labs/nano-kernel",
    "courses/pretraining-multimodal/labs/nano-pretrain",
    "courses/ai-product-ux/labs/nano-product-ux",
    "labs/end-to-end-agent-stack",
]

EXTRA_NANO_SCRIPTS = [
    "courses/eval-observability/labs/nano-eval/nano_eval.py",
    "courses/context-memory/labs/nano-memory/nano_memory.py",
    "courses/post-training/labs/nano-rlvr/nano_rlvr.py",
    "courses/computer-use/labs/nano-gui-agent/nano_gui_agent.py",
    "courses/voice-edge-ai/labs/nano-voice-agent/nano_voice_agent.py",
    "courses/durable-multi-agent/labs/nano-durable/nano_durable.py",
    "courses/hardware-kernels/labs/nano-kernel/nano_kernel.py",
    "courses/pretraining-multimodal/labs/nano-pretrain/nano_pretrain.py",
    "courses/ai-product-ux/labs/nano-product-ux/nano_product_ux.py",
]


class WorkbenchHTTPHandler(http.server.SimpleHTTPRequestHandler):
    """Serves static files AND exposes safe local-only JSON endpoints to execute nano-* labs live."""

    def _send_json(self, code: int, payload: dict) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json(200, {"ok": True, "mode": "local_live_runner", "harnesses": sorted(VALID_HARNESSES), "labs": sorted(NANO_SCRIPTS.keys())})
            return

        if parsed.path == "/api/run-stage":
            qs = urllib.parse.parse_qs(parsed.query)
            hid = (qs.get("harness", [""])[0] or qs.get("lab", [""])[0]).strip().lower()
            stage = (qs.get("stage", ["all"])[0]).strip().lower()
            if hid not in NANO_SCRIPTS or stage not in VALID_STAGES:
                self._send_json(400, {"ok": False, "error": "Invalid lab/harness or stage parameter"})
                return
            rel_script = NANO_SCRIPTS[hid]
            script = ROOT / rel_script
            proc = subprocess.run(
                [sys.executable, str(script), "--stage", stage],
                cwd=ROOT,
                capture_output=True,
                text=True,
                timeout=10,
            )
            self._send_json(
                200,
                {
                    "ok": proc.returncode == 0,
                    "harness": hid,
                    "stage": stage,
                    "command": f"python3 {rel_script} --stage {stage}",
                    "exit_code": proc.returncode,
                    "stdout": proc.stdout.strip(),
                    "stderr": proc.stderr.strip(),
                },
            )
            return

        if parsed.path == "/api/run-benchmark":
            proc = subprocess.run(
                [sys.executable, str(ROOT / "courses/harness/benchmark_all_nanos.py"), "--json"],
                cwd=ROOT,
                capture_output=True,
                text=True,
                timeout=15,
            )
            rows = json.loads(proc.stdout) if proc.returncode == 0 and proc.stdout.strip() else []
            self._send_json(200, {"ok": proc.returncode == 0, "results": rows, "stderr": proc.stderr.strip()})
            return

        super().do_GET()


def cmd_serve(port: int = 8000) -> int:
    os.chdir(ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("localhost", port), WorkbenchHTTPHandler) as httpd:
        print(f"AI Fieldnotes Interactive Studio running at http://localhost:{port}/")
        print(f"  * Harness Hub : http://localhost:{port}/courses/harness/index.html")
        print(f"  * Playground  : http://localhost:{port}/playground.html  (Live Local Runner Active!)")
        print(f"  * Builder     : http://localhost:{port}/builder.html")
        print(f"  * Study Quiz  : http://localhost:{port}/study.html")
        print(f"  * Graph Plan  : http://localhost:{port}/graph.html")
        print("Press Ctrl+C to stop.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")
    return 0


def cmd_build_index() -> int:
    os.chdir(ROOT)
    track_meta = {
        "foundations": ("00 · AI Foundations", "foundations"),
        "dsh": ("01-A · DeepSeek Harness", "harness"),
        "pi": ("01-B · Pi 微内核", "harness"),
        "opencode": ("01-C · OpenCode", "harness"),
        "cline": ("01-D · Cline", "harness"),
        "codex": ("01-E · Codex CLI", "harness"),
        "goose": ("01-F · Goose & oi-kit", "harness"),
        "openhands": ("01-G · OpenHands", "harness"),
        "knowledge-base": ("02 · Knowledge Systems", "knowledge-base"),
        "agent-platforms": ("03 · 智能体平台架构", "agent-platforms"),
        "model-deployment": ("04 · DeepSeek Flash 部署", "model-deployment"),
        "eval-observability": ("05 · AI 评测与红队安全", "eval-observability"),
        "context-memory": ("06 · Context 与长期记忆", "context-memory"),
        "post-training": ("07 · 后训练与 Agent RLVR", "post-training"),
        "computer-use": ("08 · GUI Computer-Use", "computer-use"),
        "voice-edge-ai": ("09 · 实时语音与端侧 AI", "voice-edge-ai"),
        "durable-multi-agent": ("10 · 长周期多智能体与持久执行", "durable-multi-agent"),
        "hardware-kernels": ("11 · AI 硬件架构与推理内核", "hardware-kernels"),
        "pretraining-multimodal": ("12 · 大模型预训练与多模态生成", "pretraining-multimodal"),
        "ai-product-ux": ("13 · AI 原生产品与交互工程", "ai-product-ux"),
    }

    def strip_tags(raw: str) -> str:
        return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", raw))).strip()

    lessons = sorted(
        f
        for pat in ["foundations/*.html", "courses/*/chapters/*.html"]
        for f in glob.glob(pat)
        if not f.endswith("index.html")
    )
    sections_idx, checkpoints_idx = [], []
    for rel in lessons:
        raw = open(rel, encoding="utf-8").read()
        tid = "foundations" if rel.startswith("foundations/") else rel.split("/")[1]
        tlabel, domain = track_meta.get(tid, (tid, tid))
        h1_m = re.search(r"<h1[^>]*>([\s\S]*?)</h1>", raw)
        ch_title = strip_tags(h1_m.group(1)) if h1_m else os.path.basename(rel)
        no_m = re.match(r"^(\d{2})[-_]", os.path.basename(rel))
        ch_no = no_m.group(1) if no_m else "FN"
        art_m = re.search(r"<article\b[^>]*>([\s\S]*?)</article>", raw)
        scope = art_m.group(1) if art_m else raw

        for idx, hm in enumerate(re.finditer(r"<h2([^>]*)>([\s\S]*?)</h2>", scope), 1):
            attrs, inner = hm.group(1), hm.group(2)
            id_m = re.search(r'id="([^"]+)"', attrs)
            sec_id = id_m.group(1) if id_m else f"sec-{idx}"
            sec_title = strip_tags(inner)
            if sec_title and sec_title != "自测检查点":
                sections_idx.append({"t": tid, "tl": tlabel, "d": domain, "no": ch_no, "ct": ch_title, "st": sec_title, "p": f"{rel}#{sec_id}"})

        for c_idx, cm in enumerate(re.finditer(r'<div class="checkpoint">([\s\S]*?)</div>', scope), 1):
            blk = cm.group(1)
            q_m = re.search(r"<p>([\s\S]*?)</p>", blk)
            ans_m = re.search(r"</summary>([\s\S]*?)</details>", blk)
            if q_m and ans_m:
                q = re.sub(r"^自测检查点[：:]\s*", "", strip_tags(q_m.group(1)))
                a = strip_tags(ans_m.group(1))
                if q and a:
                    checkpoints_idx.append({"id": f"{tid}-{ch_no}-{c_idx}", "track": tid, "trackLabel": tlabel, "domain": domain, "no": ch_no, "chapterTitle": ch_title, "path": rel, "q": q, "a": a})

    (ROOT / "assets/search-index.js").write_text(
        "// Auto-generated deep section heading index across all lessons for Cmd+K instant jump\n"
        f"window.AI_NOTEBOOK_SECTIONS = {json.dumps(sections_idx, ensure_ascii=False, separators=(',', ':'))};\n",
        encoding="utf-8",
    )
    (ROOT / "assets/checkpoints-index.js").write_text(
        "// Auto-generated active-recall checkpoint bank harvested from all lessons\n"
        f"window.AI_NOTEBOOK_CHECKPOINTS = {json.dumps(checkpoints_idx, ensure_ascii=False, separators=(',', ':'))};\n",
        encoding="utf-8",
    )
    print(f"Rebuilt indexes: {len(sections_idx)} H2 deep anchors & {len(checkpoints_idx)} checkpoints.")
    return 0


def cmd_test() -> int:
    os.chdir(ROOT)
    for d in UNITTEST_DIRS:
        print(f"==> unittest: {d}")
        r = subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", d, "-v"])
        if r.returncode != 0:
            return r.returncode
    stage_scripts = [f"courses/{cid}/labs/nano-{cid}/nano_{cid}.py" for cid in sorted(VALID_HARNESSES)] + EXTRA_NANO_SCRIPTS
    for script in stage_scripts:
        r = subprocess.run([sys.executable, script, "--stage", "all"], stdout=subprocess.DEVNULL)
        if r.returncode != 0:
            return r.returncode
    for cache_dir in glob.glob("courses/**/__pycache__", recursive=True):
        shutil.rmtree(cache_dir, ignore_errors=True)
    print(f"All {len(UNITTEST_DIRS)} unittest suites and {len(stage_scripts)} nano-* stage CLI checks passed.")
    return 0


def cmd_bench() -> int:
    os.chdir(ROOT)
    r = subprocess.run([sys.executable, "courses/harness/benchmark_all_nanos.py"])
    for cache_dir in glob.glob("courses/**/__pycache__", recursive=True):
        shutil.rmtree(cache_dir, ignore_errors=True)
    return r.returncode


def cmd_check() -> int:
    os.chdir(ROOT)
    errors: list[str] = []
    cat = (ROOT / "assets/catalog.js").read_text(encoding="utf-8")
    cat_paths = set(re.findall(r"path:\s*'([^']+)'", cat))
    cat_urls = set(re.findall(r"url:\s*'([^']+)'", cat))
    for p in sorted(cat_paths | cat_urls):
        if not p.startswith(("http://", "https://")) and not (ROOT / p).exists():
            errors.append(f"Missing catalog target: {p}")

    html_count = 0
    for root, dirs, files in os.walk("."):
        dirs[:] = [d for d in dirs if not d.startswith(".") and d != "node_modules"]
        for fn in files:
            if not fn.endswith(".html"):
                continue
            html_count += 1
            p = os.path.join(root, fn)
            s = open(p, encoding="utf-8").read()
            if "language-mermaid" in s:
                errors.append(f"Unrendered mermaid block in {p}")
            ids = re.findall(r'\bid="([^"]+)"', s)
            if len(ids) != len(set(ids)):
                errors.append(f"Duplicate HTML ID in {p}")
            for m in re.finditer(r'(?:href|src)="([^"]+)"', s):
                u = m.group(1)
                if u.startswith(("http://", "https://", "mailto:", "javascript:", "data:", "#", "$")) or "${" in u:
                    continue
                clean = u.split("#")[0].split("?")[0]
                if clean and not os.path.exists(os.path.normpath(os.path.join(root, clean))):
                    errors.append(f"Broken link in {p}: {u}")
                if "reader.html?doc=" in u:
                    doc = u.split("reader.html?doc=")[1].split("&")[0].split("#")[0]
                    if not os.path.exists(doc):
                        errors.append(f"Broken reader doc in {p}: {doc}")

    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Site check PASSED: {html_count} HTML pages, {len(cat_paths)} catalog entries, 0 broken links, 0 duplicate IDs.")
    return 0


def main() -> int:
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        print(__doc__.strip())
        return 0
    sub = sys.argv[1]
    if sub == "serve":
        port = int(sys.argv[2]) if len(sys.argv) > 2 else 8000
        return cmd_serve(port)
    if sub == "test":
        return cmd_test()
    if sub == "bench":
        return cmd_bench()
    if sub == "check":
        return cmd_check()
    if sub == "build-index":
        return cmd_build_index()
    if sub == "all":
        return cmd_test() or cmd_bench() or cmd_check()
    print(f"Unknown command: {sub}\n\n{__doc__.strip()}", file=sys.stderr)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
