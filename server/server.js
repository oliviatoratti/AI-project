require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const OpenAI = require("openai");
const mongoose = require("mongoose");

const User = require("./models/User");
const Post = require("./models/Post");

const app = express();

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";

const signToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

const passwordMatches = async (
  storedPassword,
  suppliedPassword
) => {
  if (!storedPassword) {
    return false;
  }

  if (
    typeof storedPassword === "string" &&
    storedPassword.startsWith("$2")
  ) {
    return bcrypt.compare(
      suppliedPassword,
      storedPassword
    );
  }

  return storedPassword === suppliedPassword;
};

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((error) => {
    console.error(
      "MongoDB connection error:",
      error.message
    );
  });

app.get("/", (req, res) => {
  res.json({
    message: "Northline Journal API is running",
  });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (password.length < 6) {
      return res.status(400).json({
        message:
          "Password must be at least 6 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: cleanEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message:
          "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const newUser = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
    });

    console.log(
      "New user registered:",
      newUser.email
    );

    const token = signToken(newUser);

    res.status(201).json({
      message: "Account created successfully!",
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error("Register error:", error);

    res.status(500).json({
      message: "Could not create account.",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message:
          "Email and password are required.",
      });
    }

    const cleanEmail = email
      .trim()
      .toLowerCase();

    const user = await User.findOne({
      email: cleanEmail,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatch = await passwordMatches(
      user.password,
      password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (
      typeof user.password === "string" &&
      !user.password.startsWith("$")
    ) {
      user.password = await bcrypt.hash(password, 10);
      await user.save();
    }

    console.log(
      "User logged in:",
      user.email
    );

    const token = signToken(user);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Server error during login.",
    });
  }
});

app.get("/api/posts", async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate("author", "name email");

    res.json(posts);
  } catch (error) {
    console.error(
      "Get posts error:",
      error
    );

    res.status(500).json({
      message: "Could not load posts.",
    });
  }
});

app.get(
  "/api/posts/:id",
  async (req, res) => {
    try {
      if (
        !mongoose.Types.ObjectId.isValid(
          req.params.id
        )
      ) {
        return res.status(400).json({
          message: "Invalid post ID.",
        });
      }

      const post = await Post.findById(
        req.params.id
      ).populate("author", "name email");

      if (!post) {
        return res.status(404).json({
          message: "Post not found.",
        });
      }

      res.json(post);
    } catch (error) {
      console.error(
        "Get single post error:",
        error
      );

      res.status(500).json({
        message: "Could not load post.",
      });
    }
  }
);

app.post("/api/posts", async (req, res) => {
  try {
    const {
      title,
      content,
      summary,
      author,
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message:
          "Title and content are required.",
      });
    }

    if (!author) {
      return res.status(401).json({
        message:
          "You must be logged in to create a post.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(author)
    ) {
      return res.status(400).json({
        message:
          "Invalid user ID. Please log in again.",
      });
    }

    const user = await User.findById(author);

    if (!user) {
      return res.status(401).json({
        message:
          "User not found. Please log in again.",
      });
    }

    const newPost = await Post.create({
      title: title.trim(),
      content: content.trim(),
      summary: summary
        ? summary.trim()
        : "",
      author: user._id,
    });

    console.log(
      "New post created:",
      newPost.title
    );

    const populatedPost =
      await Post.findById(newPost._id).populate(
        "author",
        "name email"
      );

    res.status(201).json({
      message:
        "Post created successfully!",

      post: populatedPost,
    });
  } catch (error) {
    console.error(
      "Create post error:",
      error
    );

    res.status(500).json({
      message: "Could not create post.",
    });
  }
});

app.post(
  "/api/ai/summarize",
  async (req, res) => {
    try {
      const { content } = req.body;

      if (!content || !content.trim()) {
        return res.status(400).json({
          message:
            "Article content is required.",
        });
      }

      if (!openai) {
        return res.status(503).json({
          message:
            "AI service is not configured.",
        });
      }

      const response =
        await openai.responses.create({
          model: "gpt-5-mini",

          input: `Summarize the following blog article in 2 short sentences. Keep the summary clear and easy to understand.

Article:

${content}`,
        });

      const summary =
        response.output_text?.trim();

      if (!summary) {
        return res.status(500).json({
          message:
            "AI returned an empty summary.",
        });
      }

      res.json({
        summary,
      });
    } catch (error) {
      console.error(
        "AI error:",
        error
      );

      if (
        error.status === 429 ||
        error.code ===
          "insufficient_quota"
      ) {
        return res.status(503).json({
          message:
            "AI is currently unavailable because the API has no credits.",
        });
      }

      res.status(500).json({
        message:
          "Could not generate summary.",
      });
    }
  }
);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found.",
  });
});

app.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});