"""
Unit tests for RAG Knowledge Base and citation tracking.
"""

from pathlib import Path
import pytest
from rag.index import rag_search, _KB_DIR


def test_kb_documents_count_and_header():
    md_files = list(_KB_DIR.glob("*.md"))
    assert len(md_files) >= 20, f"Expected at least 20 KB documents, found {len(md_files)}"

    for f in md_files:
        content = f.read_text(encoding="utf-8")
        assert "POC knowledge base - to be validated by a domain expert" in content, (
            f"Missing required disclaimer header in {f.name}"
        )


def test_rag_search_returns_citations():
    hits = rag_search("What constitutes circular funds flow round-tripping?", top_k=2)
    assert len(hits) > 0, "RAG search returned 0 results"
    for h in hits:
        assert "chunk_id" in h
        assert "source_doc" in h
        assert "title" in h
        assert "score" in h
        assert h["score"] >= 0.0

