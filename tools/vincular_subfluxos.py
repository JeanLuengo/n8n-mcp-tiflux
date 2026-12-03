#!/usr/bin/env python3
"""
vincular_subfluxos.py - grava os IDs dos subfluxos importados nas ferramentas do servidor MCP.

Evita abrir o campo "Workflow" no editor do n8n: ao trocar o subfluxo por ali, o n8n recarrega os
campos e apaga o mapeamento $fromAI, e a ferramenta passa a publicar um campo generico "input".

Uso:
  python tools/vincular_subfluxos.py tiflux/workflows/00_MCP_SERVER_TIFLUX.json \
      --criar ID --editar ID --fechar ID --cancelar ID
Gera <arquivo>.vinculado.json (ignorado pelo git) para importar no n8n.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ID_RE = re.compile(r"^[A-Za-z0-9]{8,32}$")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("arquivo")
    for op in ("criar", "editar", "fechar", "cancelar"):
        ap.add_argument(f"--{op}", required=True, help=f"ID do subfluxo de {op} (da URL /workflow/<ID>)")
    a = ap.parse_args()

    p = Path(a.arquivo)
    txt = p.read_text(encoding="utf-8")
    for op in ("criar", "editar", "fechar", "cancelar"):
        wid = getattr(a, op)
        if not ID_RE.match(wid):
            print(f"ID invalido para --{op}: {wid}", file=sys.stderr)
            return 2
        marcador = f"__ID_SUBFLUXO_{op.upper()}__"
        if marcador not in txt:
            print(f"marcador {marcador} nao encontrado (arquivo ja vinculado?)", file=sys.stderr)
            return 2
        txt = txt.replace(marcador, wid)

    json.loads(txt)  # garante JSON valido
    out = p.with_name(p.stem + ".vinculado.json")
    out.write_text(txt, encoding="utf-8")
    print(f"ok: {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
