
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { api } from "../../services/api";

function ResearchAssistant() {
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (trimmedQuestion.length < 3) {
      setError("Please enter a question with at least 3 characters.");
      return;
    }

    if (trimmedQuestion.length > 2000) {
      setError("Your question cannot exceed 2000 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setQuestion("");

    try {
      const result = await api.askRag(trimmedQuestion);

      setConversation((previous) => [
        ...previous,
        {
          question: trimmedQuestion,
          answer: result.answer,
          sources: result.sources || [],
        },
      ]);
    } catch (err) {
      setError(
        err.message || "Unable to get a response. Please try again."
      );
      setQuestion(trimmedQuestion);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setConversation([]);
    setError("");
    setQuestion("");
  };

  return (
    <section className="assistant-section" id="assistant">
      <div className="assistant-header">
        <div>
          <p className="section-eyebrow">INTELLIGENCE TOOLS</p>
          <h2>AI Research Assistant</h2>
          <p className="assistant-description">
            Explore video game market trends and dataset insights
            using GameScope's AI-powered research assistant.
          </p>
        </div>

        {conversation.length > 0 && (
          <button
            type="button"
            className="assistant-clear-btn"
            onClick={handleClear}
          >
            Clear conversation
          </button>
        )}
      </div>

      <div className="assistant-panel">
        <div className="assistant-intro">
          <div className="assistant-status">
            <span className="assistant-status-dot"></span>
            GameScope AI
            <span className="assistant-status-label">Research mode</span>
          </div>

          <p>
            Ask questions about game sales, platforms, genres,
            publishers, regional performance, and other information
            available in the GameScope knowledge base.
          </p>
        </div>

        {conversation.length === 0 && (
          <div className="assistant-empty">
            <h3>What would you like to investigate?</h3>
            <p>
              Start with a question about the video game market.
            </p>

            <div className="assistant-suggestions">
              {[
                "Which genres have the highest global sales?",
                "How do regional gaming preferences differ?",
                "Which platforms performed best historically?",
              ].map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  className="assistant-suggestion"
                  onClick={() => setQuestion(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {conversation.length > 0 && (
          <div className="assistant-conversation">
            {conversation.map((item, index) => (
              <article
                className="assistant-exchange"
                key={`${index}-${item.question}`}
              >
                <div className="assistant-question">
                  <span className="assistant-message-label">
                    YOUR QUESTION
                  </span>
                  <p>{item.question}</p>
                </div>

                <div className="assistant-answer">
                  <span className="assistant-message-label">
                    GAMESCOPE AI
                  </span>

                  <div className="assistant-answer-text">
                        <ReactMarkdown
                            components={{
                            h1: ({ children }) => <h3>{children}</h3>,
                            h2: ({ children }) => <h3>{children}</h3>,
                            h3: ({ children }) => <h4>{children}</h4>,
                            p: ({ children }) => <p>{children}</p>,
                            ul: ({ children }) => <ul>{children}</ul>,
                            ol: ({ children }) => <ol>{children}</ol>,
                            li: ({ children }) => <li>{children}</li>,
                            strong: ({ children }) => <strong>{children}</strong>,
                            em: ({ children }) => <em>{children}</em>,
                            }}
                        >
                            {item.answer}
                        </ReactMarkdown>
                        </div>

                  {item.sources.length > 0 && (
                    <div className="assistant-sources">
                      <span className="assistant-message-label">
                        SOURCES
                      </span>

                      <div className="assistant-source-list">
                        {item.sources.map((source, sourceIndex) => (
                          <div
                            className="assistant-source"
                            key={`${source.filename}-${sourceIndex}`}
                          >
                            <span className="assistant-source-name">
                              {source.filename}
                            </span>
                            <span className="assistant-source-type">
                              {source.file_type}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {loading && (
          <div className="assistant-loading">
            <span className="assistant-loading-dot"></span>
            <span className="assistant-loading-dot"></span>
            <span className="assistant-loading-dot"></span>
            <p>Analyzing your question...</p>
          </div>
        )}

        {error && (
          <div className="assistant-error" role="alert">
            {error}
          </div>
        )}

        <form className="assistant-form" onSubmit={handleSubmit}>
          <textarea
  className="assistant-input"
  value={question}
  onChange={(event) => setQuestion(event.target.value)}
  onKeyDown={(event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      if (question.trim().length >= 3 && !loading) {
        event.currentTarget.form.requestSubmit();
      }
    }
  }}
  placeholder="Ask a question about video game market intelligence..."
  rows={3}
  maxLength={2000}
  disabled={loading}
/>

          <div className="assistant-input-footer">
            <span className="assistant-character-count">
              {question.length}/2000 characters
            </span>

            <button
              type="submit"
              className="assistant-submit-btn"
              disabled={loading || question.trim().length < 3}
            >
              {loading ? "Analyzing..." : "Ask GameScope"}
            </button>
          </div>
        </form>

        <p className="assistant-disclaimer">
          Responses are grounded in retrieved GameScope knowledge-base
          documents. Verify important findings against the underlying data.
        </p>
      </div>
    </section>
  );
}

export default ResearchAssistant;
