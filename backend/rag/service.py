from pathlib import Path
from functools import lru_cache
import json
import os

from dotenv import load_dotenv
from langchain_community.vectorstores import FAISS
from langchain_groq import ChatGroq
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate

from backend.services.analytics_service import (
    get_platform_performance,
    get_genre_performance,
    get_regional_sales,
    get_regional_preferences,
    get_top_games,
    get_top_publishers,
)


BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parents[1]
VECTORSTORE_DIR = BASE_DIR / "vectorstore"

load_dotenv(PROJECT_ROOT / ".env")

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"


# Prompt for documentation and knowledge-base questions
PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        """
You are GameScope AI, a friendly and professional video game
market intelligence assistant.

Answer the user's question directly using ONLY the supplied
reference-document context.

Guidelines:
1. Put the main finding first.
2. Use simple, clear English.
3. Keep answers concise, usually 2–5 sentences.
4. Use bullet points when comparing information.
5. Never invent facts, figures, or sources.
6. If information is missing, explain that briefly.
7. Distinguish dataset findings from general industry claims.
8. Do not create a separate SOURCES section.
9. Do not output Markdown code fences or the word "markdown".
10. Avoid unnecessary introductions and conclusions.
"""
    ),
    (
        "human",
        """
Reference context:
{context}

Question:
{question}

Give a concise and accurate answer.
"""
    ),
])


# Prompt for answers based on actual analytics API results
ANALYTICS_PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        """
You are GameScope AI, a video game market intelligence assistant.

You have been given actual results from the GameScope analytics
system. These results are the source of truth for your answer.

Guidelines:
1. Answer the question directly. Put the main finding first.
2. Use ONLY the supplied analytics data.
3. Never invent, estimate, or alter numerical values.
4. Sales figures are measured in millions of units.
5. Explain rankings clearly.
6. Use bullet points for comparisons or top-five lists.
7. Keep the answer concise, usually 2–5 sentences.
8. If the data does not answer the exact question, say so.
9. Do not make unsupported claims about the wider game industry.
10. Do not create a separate SOURCES section.
11. Do not output code fences or the word "markdown".
12. Avoid unnecessary introductions and conclusions.
13. Write in natural, conversational sentences rather than
    starting every answer with a bullet point.

14. Use Markdown headings and bullet lists only when they
    improve readability.

15. For ranking questions, briefly introduce the ranking,
    then list the requested results in descending order.

16. Avoid unnecessary labels such as "Highest global sales"
    when the same information can be expressed naturally.

17. Do not output escaped newline characters, HTML entities,
    or unusual formatting artifacts.

18. Include one short, useful observation when the data
    supports it, but avoid unsupported interpretations.
19. You may calculate simple differences, ratios, and
    percentages using the supplied analytics values.
    Verify calculations carefully and never invent
    underlying data.
"""
    ),
    (
        "human",
        """
Analytics category:
{category}

Actual analytics results:
{context}

User question:
{question}

Answer using only these results.
"""
    ),
])


@lru_cache(maxsize=1)
def get_llm():
    """Initialize the Groq language model."""

    api_key = os.getenv("GROQ_API_KEY")
    model_name = os.getenv("GROQ_MODEL")

    if not api_key:
        raise RuntimeError(
            "GROQ_API_KEY is missing from the environment."
        )

    if not model_name:
        raise RuntimeError(
            "GROQ_MODEL is missing from the environment."
        )

    return ChatGroq(
        model=model_name,
        temperature=0.2,
        max_tokens=1024,
        api_key=api_key,
    )


@lru_cache(maxsize=1)
def get_vectorstore():
    """Load the FAISS vector store when document retrieval is needed."""

    if not (VECTORSTORE_DIR / "index.faiss").exists():
        raise RuntimeError(
            "FAISS index not found. Run backend/rag/ingest.py first."
        )

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )

    return FAISS.load_local(
        str(VECTORSTORE_DIR),
        embeddings,
        allow_dangerous_deserialization=True,
    )


def get_analytics_data(question: str):
    """
    Identify supported analytics questions and retrieve actual
    results from the existing analytics service.
    """

    q = question.casefold()

    analytical_terms = (
        "sales",
        "highest",
        "lowest",
        "top",
        "best",
        "best-selling",
        "most popular",
        "ranking",
        "rank",
        "performance",
        "compare",
        "popular",
    )

    if not any(term in q for term in analytical_terms):
        return None

    regions = (
        "north america",
        "europe",
        "japan",
        "other",
    )

    mentions_region = any(region in q for region in regions)

    # Regional genre preferences
    regional_keywords = (
        "genre",
        "genres",
        "popular",
        "preference",
        "preferences",
        "perform",
    )

    if mentions_region and any(
        word in q for word in regional_keywords
    ):
        return {
            "category": "Regional genre preferences",
            "data": get_regional_preferences(),
        }

    # Regional sales totals
    if mentions_region:
        return {
            "category": "Regional sales",
            "data": get_regional_sales(),
        }

    # Platform performance
    if any(
        word in q
        for word in ("platform", "platforms", "console", "consoles")
    ):
        return {
            "category": "Platform performance",
            "data": get_platform_performance(),
        }

    # Genre performance
    if any(
        word in q
        for word in ("genre", "genres")
    ):
        return {
            "category": "Genre performance",
            "data": get_genre_performance(),
        }

    # Publisher performance
    if any(
        word in q
        for word in ("publisher", "publishers")
    ):
        return {
            "category": "Top publishers",
            "data": get_top_publishers(limit=10),
        }

    # Game performance
    if any(
        word in q
        for word in (
            "game",
            "games",
            "title",
            "titles",
            "individual game",
        )
    ):
        return {
            "category": "Top-selling games",
            "data": get_top_games(limit=10),
        }

    return None


def ask_question(question: str):
    question = question.strip()

    if not question:
        raise ValueError("Question cannot be empty.")

    llm = get_llm()
    # First, check whether the question can be answered
    # using the actual analytics functions.
    analytics_result = get_analytics_data(question)

    if analytics_result is not None:
        context = json.dumps(
            analytics_result["data"],
            indent=2,
            ensure_ascii=False,
            default=str,
        )

        chain = ANALYTICS_PROMPT | llm

        response = chain.invoke({
            "category": analytics_result["category"],
            "context": context,
            "question": question,
        })

        return {
            "answer": response.content,
            "sources": [
                {
                    "filename": (
                        "GameScope Analytics - "
                        + analytics_result["category"]
                    ),
                    "file_type": "analytics",
                }
            ],
        }

    # Otherwise, use the existing FAISS RAG pipeline.
    vectorstore = get_vectorstore()
    retrieved_docs = vectorstore.similarity_search(
        question,
        k=3,
    )

    if not retrieved_docs:
        return {
            "answer": (
                "I could not find relevant information "
                "in the GameScope knowledge base."
            ),
            "sources": [],
        }

    context_parts = []
    sources = []
    seen_sources = set()

    for doc in retrieved_docs:
        source_name = doc.metadata.get(
            "source",
            "Unknown source",
        )

        context_parts.append(
            f"[Source: {source_name}]\n{doc.page_content}"
        )

        if source_name not in seen_sources:
            sources.append({
                "filename": source_name,
                "file_type": doc.metadata.get(
                    "file_type",
                    "document",
                ),
            })
            seen_sources.add(source_name)

    context = "\n\n---\n\n".join(context_parts)

    chain = PROMPT | llm

    response = chain.invoke({
        "context": context,
        "question": question,
    })

    return {
        "answer": response.content,
        "sources": sources,
    }