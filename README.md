# ChatGPT Clone Backend

A production-style ChatGPT backend built using FastAPI, Redis, MySQL, JWT Authentication, Background Tasks, and Groq LLMs.

The architecture is designed to provide:

- Low latency responses
- Streaming AI output
- Persistent chat history
- Context-aware conversations
- Redis-powered memory
- Scalable backend design

---

# Tech Stack

## Backend

- FastAPI
- Python
- SQLAlchemy
- MySQL

## Cache & Memory

- Redis

## Authentication

- JWT

## AI

- Groq
- LangChain

## Deployment Ready

- Docker (Future)
- Nginx (Future)

---

# High Level Architecture

```text
Frontend (React)
        |
        v
FastAPI Backend
        |
        +------------------+
        |                  |
        v                  v
     Redis             MySQL
 (Fast Memory)    (Persistence Layer)
        |
        v
      Groq LLM
```

---

# Authentication Flow

## Register

```http
POST /auth/register
```

Creates a new user.

Stored in MySQL:

```text
users
 ├─ id
 ├─ username
 ├─ email
 └─ password_hash
```

---

## Login

```http
POST /auth/login
```

Returns:

```json
{
  "access_token": "jwt_token"
}
```

Frontend stores the token and sends it in every request:

```http
Authorization: Bearer <token>
```

---

# Database Schema

## Users Table

```text
users
```

| Column | Type |
|----------|----------|
| id | INT |
| username | VARCHAR |
| email | VARCHAR |
| password_hash | VARCHAR |

---

## Conversations Table

```text
conversations
```

| Column | Type |
|----------|----------|
| id | INT |
| conversation_id | UUID |
| user_id | INT |
| title | VARCHAR |
| summary | TEXT |
| created_at | DATETIME |

Stores metadata about conversations.

---

## Messages Table

```text
messages
```

| Column | Type |
|----------|----------|
| id | INT |
| conversation_id | UUID |
| role | VARCHAR |
| content | LONGTEXT |
| created_at | DATETIME |

Stores the complete conversation history.

---

# Redis Usage

Redis is used as the memory layer.

Purpose:

- Fast reads
- Context building
- Reduced database load
- Lower response latency

---

# Redis Keys

## Conversation Metadata

Key:

```text
conversation:{conversation_id}
```

Example:

```json
{
  "conversation_id": "abc123",
  "user_id": 1,
  "summary": "",
  "message_count": 0
}
```

---

## Recent Messages

Key:

```text
recent:{conversation_id}
```

Stores only the latest 20 messages.

Example:

```json
{
  "role": "user",
  "content": "Hello"
}
```

Redis List:

```text
recent:abc123

1. user: Hello
2. assistant: Hi
3. user: Explain Redis
4. assistant: Redis is...
```

Implementation:

```python
redis_client.rpush(
    key,
    json.dumps(message)
)

redis_client.ltrim(
    key,
    -20,
    -1
)
```

---

## Conversation Summary

Key:

```text
summary:{conversation_id}
```

Example:

```text
User is learning Redis and FastAPI.
```

---

## Message Counter

Key:

```text
count:{conversation_id}
```

Example:

```text
14
```

Used to trigger summary generation.

---

# Chat Flow

## New Chat

User clicks:

```text
New Chat
```

Frontend opens an empty conversation.

No conversation is created yet.

---

## First Message

Frontend sends:

```json
{
  "conversation_id": null,
  "message": "Hello"
}
```

Backend:

```python
get_or_create_conversation_id()
```

Creates:

```text
UUID Conversation ID
```

Example:

```text
d3d54e37-33f7-420d-b626-ee096cd92715
```

Conversation metadata is stored in Redis immediately.

---

## Existing Chat

Frontend sends:

```json
{
  "conversation_id":"abc123",
  "message":"What is Redis?"
}
```

Backend verifies ownership:

```python
verify_conversation_owner()
```

Ensures users cannot access others' conversations.

---

# Context Building

Before calling the LLM:

```python
context = build_context(
    conversation_id
)
```

Context consists of:

```text
Summary
+
Recent Messages
```

Example:

```text
Conversation Summary:
User is learning FastAPI and Redis.

Recent Messages:
user: What is Redis?
assistant: Redis is...
user: Explain caching.
```

---

# Why Only Last 20 Messages?

Without limits:

```text
Conversation keeps growing forever.
```

Problems:

- Higher token usage
- Increased latency
- More expensive inference

Solution:

```text
Summary
+
Last 20 Messages
```

Benefits:

- Small prompt size
- Fast inference
- Long-term memory retained

---

# Summary Generation

Each message increments a Redis counter.

```python
increment_message_count()
```

Example:

```text
1
2
3
...
20
```

When counter reaches 20:

```python
generate_summary()
```

Summary is regenerated.

Then:

```python
reset_message_count()
```

Counter resets to 0.

---

# Streaming Architecture

The backend streams tokens directly from Groq.

```python
for chunk in llm.stream(context):
    yield chunk.content
```

Response reaches frontend token-by-token.

---

# Conversation ID Streaming

The first chunk sent to frontend:

```json
{
  "type": "conversation",
  "conversation_id": "abc123"
}
```

Frontend stores:

```text
activeConversationId
```

All future messages use this ID.

---

# Background Task Optimization

## Problem

Traditional flow:

```text
User
 ↓
DB Write
 ↓
Commit
 ↓
LLM
 ↓
Response
```

Database operations increase latency.

---

## Solution

FastAPI Background Tasks.

```python
background_tasks.add_task(...)
```

Database operations happen after response processing starts.

---

# User Message Lifecycle

User sends:

```text
Hello
```

Immediately:

```text
Redis Updated
```

Background:

```text
Save Message To MySQL
Increment Counter
```

LLM starts immediately.

---

# Assistant Message Lifecycle

After LLM finishes:

```text
Assistant Message Stored In Redis
```

Background:

```text
Save Assistant Message
Increment Counter
Generate Summary If Needed
```

---

# Persistence Strategy

## Redis

Stores:

- Recent 20 messages
- Summary
- Message count
- Conversation metadata

Purpose:

```text
Speed
```

---

## MySQL

Stores:

- All conversations
- All messages
- User accounts

Purpose:

```text
Persistence
```

---

# Fetch Conversations

Used for left sidebar.

```http
GET /chat/
```

Response:

```json
[
  {
    "conversation_id":"abc123",
    "title":"Explain Redis"
  }
]
```

---

# Fetch Messages

Used when opening a conversation.

```http
GET /messages/{conversation_id}
```

Supports cursor pagination.

Example:

```http
GET /messages/abc123?cursor=50
```

Used for infinite scrolling.

---

# Complete Request Lifecycle

```text
User Sends Message
        |
        v
Create/Get Conversation
        |
        v
Store User Message In Redis
        |
        v
Build Context
(Summary + Last 20 Messages)
        |
        v
Call Groq LLM
        |
        v
Stream Response
        |
        v
Store Assistant Message In Redis
        |
        v
Background Tasks
     |
     +--> Save Messages To MySQL
     |
     +--> Increment Counter
     |
     +--> Generate Summary
     |
     +--> Update Summary
```

---

# Performance Optimizations

## Redis Context Cache

Avoids database reads for every request.

---

## Background Tasks

Database writes do not block response generation.

---

## Conversation Summaries

Prevents prompt explosion.

---

## Last 20 Messages Strategy

Keeps token count small.

---

## Streaming Responses

Improves perceived response speed.

---

## Redis Counters

Avoids generating summaries after every message.

---

# Future Improvements

- Async SQLAlchemy
- Kafka Event Streaming
- WebSockets
- Vector Database Memory
- RAG Integration
- Multi-LLM Support
- Rate Limiting
- Docker Deployment
- Nginx Reverse Proxy
- Conversation Search
- Chat Export

---

# Design Philosophy

```text
Redis = Speed

MySQL = Persistence

Background Tasks = Low Latency

Summary + Recent Messages = Long Context

Streaming = Better UX
```

This architecture provides a scalable, production-style foundation for building a ChatGPT-like application with low latency, persistent memory, and efficient context management.