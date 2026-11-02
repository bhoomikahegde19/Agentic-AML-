"""
RAG Engine & Vector Retrieval Index.
Indexes 20 curated AML knowledge base documents and returns semantically ranked chunks
with full source citations and chunk IDs for regulatory compliance auditing.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import List, Dict, Any, Optional

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class AMLKnowledgeIndex:
    def __init__(self, kb_dir: Path) -> None:
        self.kb_dir = kb_dir
        self.chunks: List[Dict[str, Any]] = []
        self.vectorizer: Optional[TfidfVectorizer] = None
        self.tfidf_matrix = None
        self._build_index()

    def _build_index(self) -> None:
        md_files = sorted(list(self.kb_dir.glob("*.md")))
        chunk_idx = 1
        for fpath in md_files:
            text = fpath.read_text(encoding="utf-8")
            # Remove HTML comment header
            cleaned = re.sub(r"<!--.*?-->", "", text, flags=re.DOTALL).strip()
            # Extract main title
            title_match = re.search(r"^#\s+(.+)$", cleaned, flags=re.MULTILINE)
            title = title_match.group(1).strip() if title_match else fpath.stem

            # Split into sections by H2 headers
            sections = re.split(r"\n(?=##\s+)", cleaned)
            for sec in sections:
                sec_text = sec.strip()
                if len(sec_text) < 40:
                    continue
                self.chunks.append({
                    "chunk_id": f"CHUNK_{chunk_idx:03d}",
                    "source_doc": fpath.name,
                    "title": title,
                    "text": sec_text,
                })
                chunk_idx += 1

        texts = [c["text"] for c in self.chunks]
        if texts:
            self.vectorizer = TfidfVectorizer(stop_words="english")
            self.tfidf_matrix = self.vectorizer.fit_transform(texts)

    def search(self, query: str, top_k: int = 3) -> List[Dict[str, Any]]:
        if not self.chunks or self.vectorizer is None or self.tfidf_matrix is None:
            return []

        q_vec = self.vectorizer.transform([query])
        sims = cosine_similarity(q_vec, self.tfidf_matrix)[0]
        top_indices = np.argsort(sims)[::-1][:top_k]

        results = []
        for idx in top_indices:
            score = float(sims[idx])
            if score > 0.05:  # Relevance threshold
                item = dict(self.chunks[idx])
                item["score"] = round(score, 4)
                results.append(item)

        # Fallback if query terms were out of vocabulary
        if not results:
            for idx in top_indices[:top_k]:
                item = dict(self.chunks[idx])
                item["score"] = round(float(sims[idx]), 4)
                results.append(item)
        return results


# Global lazy singleton instance
PROJECT_ROOT = Path(__file__).resolve().parent.parent
_KB_DIR = PROJECT_ROOT / "rag" / "kb"
_RAG_INDEX_INSTANCE: Optional[AMLKnowledgeIndex] = None


def get_rag_index() -> AMLKnowledgeIndex:
    global _RAG_INDEX_INSTANCE
    if _RAG_INDEX_INSTANCE is None:
        _RAG_INDEX_INSTANCE = AMLKnowledgeIndex(_KB_DIR)
    return _RAG_INDEX_INSTANCE


def rag_search(query: str, top_k: int = 3) -> List[Dict[str, Any]]:
    return get_rag_index().search(query, top_k=top_k)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Test RAG search.")
    parser.add_argument("--query", default="What are the red flags of structuring and smurfing?")
    args = parser.parse_args()

    print(f"Query: {args.query}")
    hits = rag_search(args.query, top_k=3)
    for i, h in enumerate(hits, 1):
        print(f"\n--- Result {i} (Score: {h['score']}, Doc: {h['source_doc']}, Chunk: {h['chunk_id']}) ---")
        print(f"Title: {h['title']}")
        print(f"Content:\n{h['text'][:200]}...")
