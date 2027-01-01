import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.rag.service import ask_question


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/rag",
    tags=["RAG Assistant"]
)


class RAGRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=3,
        max_length=2000,
        description="Question about video game market intelligence"
    )


class RAGSource(BaseModel):
    filename: str
    file_type: str


class RAGResponse(BaseModel):
    answer: str
    sources: list[RAGSource]


@router.post("/ask", response_model=RAGResponse)
def ask_rag(request: RAGRequest):
    try:
        result = ask_question(request.question)

        return RAGResponse(**result)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception:
        logger.exception("RAG request failed")
        raise HTTPException(
            status_code=502,
            detail="The AI assistant could not process your question. Please try again."
        )