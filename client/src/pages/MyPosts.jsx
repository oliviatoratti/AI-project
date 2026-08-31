import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function MyPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const savedUser = localStorage.getItem("user");

        if (!savedUser) {
          setLoading(false);
          return;
        }

        const user = JSON.parse(savedUser);

        const response = await axios.get(
          "http://localhost:5000/api/posts"
        );

        const userPosts = response.data.filter(
          (post) =>
            post.author &&
            String(post.author._id) === String(user.id)
        );

        setPosts(userPosts);
      } catch (error) {
        console.error("Could not load posts:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  if (loading) {
    return (
      <main className="page-container">
        <h1>My Posts</h1>
        <p>Loading your posts...</p>
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1>My Posts</h1>
          <p>Your published articles</p>
        </div>

        <Link to="/create" className="button">
          + New Post
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✍️</div>

          <h2>No posts yet</h2>

          <p>
            You haven't published any articles yet.
          </p>

          <Link to="/create" className="button">
            Write Your First Article
          </Link>
        </div>
      ) : (
        <div className="posts-list">
          {posts.map((post) => (
            <article className="post-card" key={post._id}>
              <h2>{post.title}</h2>

              <p className="post-date">
                {new Date(post.createdAt).toLocaleDateString()}
              </p>

              <div className="post-content-preview">
                {post.content}
              </div>

              {post.summary && (
                <div className="summary-box">
                  <strong>✨ AI Summary</strong>
                  <p>{post.summary}</p>
                </div>
              )}

              <Link
                to={`/article/${post._id}`}
                className="read-more"
              >
                Read full article →
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default MyPosts;