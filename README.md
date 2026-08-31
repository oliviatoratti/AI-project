# Nexus

A personal blog app for writing, publishing, and reading your articles.

## Overview

Nexus gives you a simple publishing experience: create an account, write posts, browse your work, and generate a short summary for articles.

## Features

- User registration and login
- Create, view, and browse published posts
- Personal post dashboard
- Quick article summary generation using OpenAI (currently not working as intended)
- MongoDB-backed storage
- React front end with an Express API backend

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: bcrypt + JWT
- AI: OpenAI API

## Project Structure

```text
.
├── client/                  # React frontend
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── server/                 # Express API
│   ├── models/
│   ├── server.js
│   └── package.json
├── README.md
├── .gitignore
└── package.json            # not required for app runtime
```