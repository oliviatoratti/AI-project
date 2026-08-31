import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

function Article() {
  const { id } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadArticle() {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `http://localhost:5000/api/posts/${id}`
        );

        setPost(response.data);
      } catch (err) {
        console.error("Error loading article:", err);

        setError(
          err.response?.data?.message ||
            "Could not load this article."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadArticle();
    } else {
      setLoading(false);
      setError("No article was selected.");
    }
  }, [id]);

  if (loading) {
    return (
      <main className="article-page">
        <div className="article-loading">
          <p>Loading article...</p>
        </div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="article-page">
        <div className="article-error">
          <h1>Article not found</h1>

          <p>
            {error || "We couldn't find this article."}
          </p>

          <Link to="/my-posts" className="button">
            ← Back to My Posts
          </Link>
        </div>
      </main>
    );
  }

  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString(
        "en-US",
        {
          year: "numeric",
          month: "long",
          day: "numeric",
        }
      )
    : "";

  return (
    <main className="article-page">
      <Link to="/my-posts" className="back-link">
        ← Back to My Posts
      </Link>

      <article className="article">
        <header className="article-header">
          <h1>{post.title}</h1>

          <p className="article-meta">
            {post.author?.name
              ? `By ${post.author.name}`
              : "By you"}

            {formattedDate && ` · ${formattedDate}`}
          </p>
        </header>

        {post.summary && (
          <section className="article-summary">
            <h2>✨ AI Summary</h2>

            <p>{post.summary}</p>
          </section>
        )}

        <section className="article-content">
          {post.content}
        </section>
      </article>
    </main>
  );
}

export default Article;