import abc
import hashlib
import math
from typing import List, Optional
import httpx
from app.core.config import settings
from app.core.logging import logger


class BaseEmbeddingProvider(abc.ABC):
    @abc.abstractmethod
    def embed_text(self, text: str) -> List[float]:
        pass

    @abc.abstractmethod
    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        pass


class OpenAIEmbeddingProvider(BaseEmbeddingProvider):
    def __init__(self, api_key: str, model: str = "text-embedding-3-small"):
        self.api_key = api_key
        self.model = model
        self.api_url = "https://api.openai.com/v1/embeddings"

    def embed_text(self, text: str) -> List[float]:
        return self.embed_batch([text])[0]

    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "input": texts,
            "model": self.model
        }
        with httpx.Client(timeout=30.0) as client:
            res = client.post(self.api_url, headers=headers, json=payload)
            res.raise_for_status()
            data = res.json()
            return [item["embedding"] for item in data["data"]]


class FallbackDeterministicEmbeddingProvider(BaseEmbeddingProvider):
    """
    Zero-external-dependency deterministic embedding generator (1536 dimensions).
    Uses hashed character n-grams and token projections with L2 normalization.
    Ensures tests and offline hackathon demos execute instantly without external API keys.
    """
    def __init__(self, dimensions: int = 1536):
        self.dimensions = dimensions

    def _generate_vector(self, text: str) -> List[float]:
        tokens = text.lower().split()
        vec = [0.0] * self.dimensions

        for idx, token in enumerate(tokens):
            token_hash = int(hashlib.md5(token.encode("utf-8")).hexdigest(), 16)
            pos1 = token_hash % self.dimensions
            pos2 = (token_hash // self.dimensions) % self.dimensions
            weight = 1.0 / (1.0 + math.log(idx + 1))
            vec[pos1] += weight
            vec[pos2] += weight * 0.5

        # L2 Normalization
        norm = math.sqrt(sum(x * x for x in vec))
        if norm > 0:
            vec = [x / norm for x in vec]
        else:
            vec[0] = 1.0

        return vec

    def embed_text(self, text: str) -> List[float]:
        return self._generate_vector(text)

    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        return [self._generate_vector(t) for t in texts]


def get_embedding_provider() -> BaseEmbeddingProvider:
    if settings.OPENAI_API_KEY and len(settings.OPENAI_API_KEY.strip()) > 10:
        logger.info(f"Using OpenAI Embedding Provider ({settings.EMBEDDING_MODEL})")
        return OpenAIEmbeddingProvider(
            api_key=settings.OPENAI_API_KEY,
            model=settings.EMBEDDING_MODEL
        )
    logger.info("Using Fallback Deterministic Embedding Provider (Zero-Dependency Offline Mode)")
    return FallbackDeterministicEmbeddingProvider(dimensions=settings.EMBEDDING_DIMENSIONS)
