import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="home">
      <section className="hero">
        <h1>Welcome to Nexus</h1>

        <p>
          Write. Publish. Reflect.
        </p>

        <Link to="/create" className="button">
          Write an Article
        </Link>
      </section>
    </main>
  );
}

export default Home;