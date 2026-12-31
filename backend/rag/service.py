from pathlib import Path
from functools import lru_cache
import os

from dotenv import load_dotenv
from langchain_community.vectorstores import FAISS
from langchain_groq import ChatGroq
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate


BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parents[1]
VECTORSTORE_DIR = BASE_DIR / "vectorstore"

load_dotenv(PROJECT_ROOT / ".env")

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        """
You are GameScope AI, a video game market intelligence research assistant.

Answer the user's question using ONLY the supplied context.

Rules:
- Do not invent facts, statistics, or sources.
- If the context does not contain enough information, clearly say so.
- Explain relevant figures accurately, including their units.
- Distinguish historical dataset findings from general industry claims.
- Keep answers clear, professional, and useful.
- Cite factual claims using the provided source labels, for example [Source: gamescope_dataset_reference.md].
"""
    ),
    (
        "human",
        """
Context:
{context}

Question:
{question}

Provide a well-structured answer with source citations.
"""
    ),
])


@lru_cache(maxsize=1)
def get_rag_components():
    api_key = os.getenv("GROQ_API_KEY")
    model_name = os.getenv("GROQ_MODEL")

    if not api_key:
        raise RuntimeError("GROQ_API_KEY is missing from the environment.")

    if not model_name:
        raise RuntimeError("GROQ_MODEL is missing from the environment.")

    if not (VECTORSTORE_DIR / "index.faiss").exists():
        raise RuntimeError("FAISS index not found. Run backend/rag/ingest.py first.")

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )

    vectorstore = FAISS.load_local(
        str(VECTORSTORE_DIR),
        embeddings,
        allow_dangerous_deserialization=True,
    )

    llm = ChatGroq(
        model=model_name,
        temperature=0.2,
        max_tokens=1024,
        api_key=api_key,
    )

    return vectorstore, llm


def ask_question(question: str):
    question = question.strip()

    if not question:
        raise ValueError("Question cannot be empty.")

    vectorstore, llm = get_rag_components()

    retrieved_docs = vectorstore.similarity_search(
        question,
        k=3,
    )

    if not retrieved_docs:
        return {
            "answer": "I could not find relevant information in the GameScope knowledge base.",
            "sources": [],
        }

    context_parts = []
    sources = []
    seen_sources = set()

    for doc in retrieved_docs:
        source_name = doc.metadata.get("source", "Unknown source")

        context_parts.append(
            f"[Source: {source_name}]\n{doc.page_content}"
        )

        if source_name not in seen_sources:
            sources.append({
                "filename": source_name,
                "file_type": doc.metadata.get("file_type", "document"),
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
