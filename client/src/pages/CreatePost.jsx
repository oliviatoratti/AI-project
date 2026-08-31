import { useState } from "react";
import axios from "axios";

function CreatePost() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);

  async function generateSummary() {
    if (!content.trim()) {
      alert("Please write some content first.");
      return;
    }

    setLoading(true);
    setSummary("");

    try {
      const response = await axios.post(
        "http://localhost:5000/api/ai/summarize",
        {
          content,
        }
      );

      setSummary(response.data.summary);
    } catch (error) {
      console.error("AI error:", error);

      alert(
        "Summary generation is currently unavailable. You can still publish your post."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      alert("Please enter a title and article content.");
      return;
    }

    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      alert("Please log in first.");
      return;
    }

    const user = JSON.parse(savedUser);

    setPublishing(true);

    try {
      await axios.post("http://localhost:5000/api/posts", {
        title,
        content,
        summary,
        author: user.id,
      });

      alert("Post published successfully!");

      setTitle("");
      setContent("");
      setSummary("");
    } catch (error) {
      console.error("Publish error:", error);

      alert(
        error.response?.data?.message ||
          "Could not create post."
      );
    } finally {
      setPublishing(false);
    }
  }

  return (
    <main className="form-page">
      <div className="form-container create-post-container">
        <h1>Create Post</h1>

        <p className="page-description">
          Share your thoughts.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="title">Article Title</label>

          <input
            id="title"
            type="text"
            placeholder="Enter your article title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label htmlFor="content">Article Content</label>

          <textarea
            id="content"
            placeholder="Write your article here..."
            rows="12"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <button
            type="button"
            onClick={generateSummary}
            disabled={loading}
            className="ai-button"
          >
            {loading
              ? "✨ Generating summary..."
              : "✨ Create Quick Summary"}
          </button>

          {loading && (
            <div className="summary-box loading">
              <p>✨ Pulling together a short summary...</p>
            </div>
          )}

          {summary && !loading && (
            <div className="summary-box">
              <h3>✨ Quick Summary</h3>
              <p>{summary}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={publishing}
          >
            {publishing
              ? "Publishing..."
              : "Publish Post"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default CreatePost;