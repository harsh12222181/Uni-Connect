<div align="center">

<!-- [UNIVERSITY LOGO HERE] -->

# UNI CONNECT
### AI-Powered Semantic Student & Alumni Networking Platform

**Submitted in partial fulfillment of the requirements for the degree of**
**Bachelor of Technology (B.Tech) in Computer Science & Engineering**

**Submitted by:**
[Your Name]
Registration Number: [Your Reg No]
Course: [Your Course]

**Under the Guidance of:**
[Supervisor Name]
[Designation]

**Department of Computer Science and Engineering**
**[University Name]**
**[Date]**

</div>

<div style="page-break-after: always;"></div>

---

# PRELIMINARY PAGES

## 1. Declaration

I hereby declare that the project entitled **"UNI CONNECT: AI-Powered Semantic Student & Alumni Networking Platform"** submitted for the B.Tech degree is my original work and the project has not formed the basis for the award of any degree, diploma, fellowship, or any other similar titles.

**Date:** [Date]  
**Signature:** ______________  
**Name:** [Your Name]  
**Registration No:** [Your Reg No]

---

## 2. Certificate

This is to certify that the project entitled **"UNI CONNECT: AI-Powered Semantic Student & Alumni Networking Platform"** is the bona fide work carried out by **[Your Name]** ([Your Reg No]), a student of B.Tech (Computer Science & Engineering), during the academic year [Year], in partial fulfillment of the requirements for the award of the Degree of Bachelor of Technology.

**Supervisor Signature:** ______________  
**Name:** [Supervisor Name]  
**Date:** [Date]  

---

## 3. Acknowledgement

I would like to express my sincere gratitude to my mentor, **[Supervisor Name]**, for their continuous guidance, encouragement, and invaluable feedback throughout this project. I also extend my thanks to the **[University Name]** administration and the Department of Computer Science for providing the necessary resources.

Additionally, I acknowledge the vibrant open-source communities behind React, Node.js, Express, PostgreSQL, and OpenAI. The AI research concepts regarding vector embeddings and semantic search deeply inspired the recommendation engine architecture of this platform.

---

## 4. Abstract

Modern universities host thousands of students and alumni, yet meaningful professional networking remains surprisingly difficult. Most connections are left to chance or superficial social circles, while traditional platforms like LinkedIn focus on keyword-matching and formal job hunting rather than deep, semantic compatibility between students sharing similar projects, research goals, or technical stacks.

**Uni Connect** solves this by introducing an AI-powered semantic networking platform designed specifically for the university ecosystem. Instead of relying purely on explicit social graphs or keyword overlap, the system utilizes high-dimensional vector embeddings to understand the true semantic context of a student's profile and uploaded resume. 

The architecture combines Natural Language Processing (NLP) for resume intelligence, `pgvector` for scalable approximate nearest-neighbor similarity search, and a robust hybrid recommendation engine. To ensure scalability and modularity, the platform employs a multi-agent architectural pattern where specialized agents handle parsing, embedding generation, and match validation asynchronously.

Alongside AI-driven recommendations, the system features a real-time messaging pipeline powered by WebSockets, allowing instant communication. It also hosts an alumni referral network, providing a structured ecosystem where students can find mentors, startup co-founders, or career referrals based on proven technical alignment rather than random networking. 

<div style="page-break-after: always;"></div>

---

# TABLE OF CONTENTS

1. **CHAPTER 1 — INTRODUCTION**
2. **CHAPTER 2 — EXISTING SYSTEM**
3. **CHAPTER 3 — PROPOSED SYSTEM**
4. **CHAPTER 4 — SOFTWARE REQUIREMENT ANALYSIS**
5. **CHAPTER 5 — SYSTEM DESIGN**
6. **CHAPTER 6 — AI & MACHINE LEARNING MODULE**
7. **CHAPTER 7 — IMPLEMENTATION**
8. **CHAPTER 8 — TESTING**
9. **CHAPTER 9 — RESULTS & OUTPUT**
10. **CHAPTER 10 — SECURITY & SCALABILITY**
11. **CHAPTER 11 — FUTURE SCOPE**
12. **CHAPTER 12 — CONCLUSION**
13. **BIBLIOGRAPHY**
14. **APPENDIX**

<div style="page-break-after: always;"></div>

---

# CHAPTER 1 — INTRODUCTION

## 1.1 Background

In massive university ecosystems, students often find themselves disconnected. Despite being surrounded by peers with complementary skills, shared research interests, and similar entrepreneurial goals, finding the right collaborator or mentor is largely serendipitous. Traditional networking systems—like alumni portals or LinkedIn—are either too rigid, too broad, or rely on shallow explicit connections (e.g., matching the keyword "React"). They fail to capture the nuances of a student’s trajectory.

## 1.2 Problem Statement

> "Students and alumni struggle to connect with like-minded peers, mentors, and collaborators despite sharing similar goals, technical stacks, and interests, due to the lack of an intelligent, context-aware university networking ecosystem."

Current platforms do not process the actual *meaning* of what a student has built or wants to build.

## 1.3 Objectives

The primary objectives of Uni Connect are:
*   **Semantic Networking:** Move beyond keywords to match users based on contextual similarity using AI.
*   **Resume Intelligence:** Automatically parse and extract insights from uploaded CVs.
*   **AI Recommendations:** Generate highly relevant match suggestions for collaborations or mentorships.
*   **Alumni Referrals:** Provide a dedicated space for alumni to post opportunities and host referrals.
*   **Real-time Interaction:** Enable low-latency communication between matched users.

## 1.4 Scope of Project

The scope of the project encompasses the university ecosystem (specifically suited for large campuses like LPU). It bridges current students, passing-out seniors, and alumni networks. It includes the development of the web client, the backend microservices, the AI/NLP recommendation engine using vector databases, and the real-time chat service.

## 1.5 Applications

*   **Startup Team Building:** Finding technical co-founders with complementary skills.
*   **Mentorship:** Connecting juniors with seniors or alumni based on similar project histories.
*   **Hackathon Teaming:** Quickly finding teammates with specific technical proficiencies.
*   **Referral Hiring:** Allowing alumni to refer students with high semantic compatibility to their company profiles.

---

> **[ IMAGE REQUIRED: fig_1_uniconnect_ecosystem.png ]**
> *(Must Show: Students, Alumni, Resume Upload, AI Matching, Recommendations, Chat System, Referral Network)*

<div style="page-break-after: always;"></div>

---

# CHAPTER 2 — EXISTING SYSTEM

## 2.1 Existing Platforms

Currently, university networking occurs through a fragmented mix of platforms:
*   **LinkedIn:** The industry standard, but overly formal and heavily optimized for recruiters, not peer-to-peer student collaboration.
*   **Facebook/WhatsApp Groups:** High noise-to-signal ratio, completely manual, zero algorithmic matching.
*   **Discord Servers:** Good for real-time chat, but lacks structured professional identity and historical project context.
*   **Standard Alumni Portals:** Often outdated, functioning merely as basic directories rather than active, intelligent connection engines.

## 2.2 Limitations

*   **Keyword Matching:** Searching "Machine Learning" misses someone whose resume says "Trained PyTorch Transformers".
*   **Shallow Networking:** Connections are based on mutual friends, not mutual technical or intellectual compatibility.
*   **No AI Understanding:** Existing university portals cannot read or understand a student's project trajectory.
*   **Not Student-Focused:** Platforms like LinkedIn do not cater to the specific use-cases of a university (e.g., finding a hackathon partner for this weekend).

## 2.3 Comparative Analysis Table

> **[ IMAGE REQUIRED: table_existing_vs_uniconnect.png ]**

| Feature | LinkedIn | WhatsApp/Discord | Standard Alumni Portal | Uni Connect |
| :--- | :---: | :---: | :---: | :---: |
| **Networking Focus** | Global / Jobs | Social / Casual | Directory Listing | **Campus Ecosystem** |
| **AI Profile Matching** | Keyword-based | None | None | **Semantic / Vector AI** |
| **Resume Parsing** | Yes | No | No | **Yes (NLP Extracted)** |
| **Anonymous/Guest Access** | No | Yes | No | **Yes (Restricted)** |
| **Alumni Referral Hosting** | General | Unstructured | Basic | **Dedicated Engine** |
| **Real-time Compatibility** | Low | N/A | N/A | **High (Cosine Similarity)**|

<div style="page-break-after: always;"></div>

---

# CHAPTER 3 — PROPOSED SYSTEM

*This section outlines the scalable AI networking infrastructure that powers Uni Connect.*

## 3.1 System Overview

Uni Connect shifts the paradigm from manual searching to intelligent curation. The user flow is streamlined: a user signs up, uploads their CV, and the system takes over. The backend extracts text, normalizes data, generates high-dimensional embeddings, and stores them. When the user visits their dashboard, the system performs a vector similarity search across the database to rank and recommend the most contextually relevant peers and alumni. Real-time WebSockets allow for immediate communication once a connection is made.

## 3.2 Core Features

*   **Resume Intelligence:** Automated extraction of skills, projects, and education histories.
*   **Semantic Recommendation:** AI matching based on the underlying meaning of profile data, not just text overlap.
*   **Compatibility Engine:** A weighted scoring system that ranks suggested connections.
*   **Alumni Referral Hosting:** A dedicated feed where alumni can post opportunities exclusively for verified students.
*   **Real-Time Chat:** Low-latency, persistent messaging for active connections.

## 3.3 Multi-Agent Architecture

To maintain scalability and separation of concerns, the AI and data processing pipeline is modeled on a Multi-Agent Architecture.

| Agent | Responsibility |
| :--- | :--- |
| **Resume Agent** | Parses PDF/DOCX files, cleans text, and extracts structured skills. |
| **Embedding Agent** | Interfaces with LLMs/Transformers to generate high-dimensional vectors. |
| **Matching Agent** | Queries the Vector DB for approximate nearest neighbors (ANN). |
| **Recommendation Agent**| Applies business logic, scoring, and graph weights to rank users. |
| **Graph Agent** | Maps social relationships (who knows who, who is already connected). |
| **Chat Agent** | Manages real-time WebSocket state and message persistence. |

> **[ IMAGE REQUIRED: fig_multi_agent_architecture.png ]**
> *(Must Show: Frontend → API → Agents → Vector DB → Recommendation Engine)*

## 3.4 Workflow Pipeline

1. **Resume Upload** (Client)
2. **Parsing** (Resume Agent)
3. **NLP Cleaning** (Backend Processor)
4. **Embeddings** (Embedding Agent)
5. **Vector DB Insertion** (PostgreSQL + pgvector)
6. **Matching** (Cosine Similarity via Matching Agent)
7. **Recommendation** (Ranking via Recommendation Agent)
8. **Connection & Chat** (Graph & Chat Agents)

> **[ IMAGE REQUIRED: fig_system_pipeline.png ]**

<div style="page-break-after: always;"></div>

---

# CHAPTER 4 — SOFTWARE REQUIREMENT ANALYSIS

## 4.1 Functional Requirements

*   **Authentication:** Users must be able to sign up/login, ideally restricted by university email domains (e.g., `@lpu.in`).
*   **Profile Generation:** The system must automatically populate profiles via resume uploads.
*   **Match Discovery:** The system must provide a ranked list of recommended users.
*   **Messaging:** Connected users must be able to send and receive real-time messages.
*   **Referrals:** Alumni must be able to create, edit, and delete referral posts; students must be able to view and interact with them.

## 4.2 Non-Functional Requirements

*   **Scalability:** The architecture must support stateless scaling (e.g., via Vercel) and handle thousands of active students.
*   **Low Latency:** Vector searches must execute in milliseconds using approximate nearest neighbor indexing.
*   **Security:** APIs must be protected via JWT; rate-limiting must prevent abuse.
*   **Fault Tolerance:** The failure of an AI API (e.g., OpenAI) should degrade gracefully without crashing the core app.
*   **Privacy:** Resumes and private chats must be securely stored and isolated.

## 4.3 Hardware Requirements (Server/Cloud Equivalent)

*   **Processing:** Minimum 2 vCPUs for backend processing.
*   **Memory:** Minimum 2GB RAM for Node.js backend; Vector DB optimized RAM.
*   **Storage:** 10GB+ SSD for PostgreSQL and document storage.

## 4.4 Software Requirements

*   **Frontend:** React (Vite), Tailwind CSS
*   **Backend:** Node.js, Express.js
*   **Database:** PostgreSQL with `pgvector` extension
*   **Caching/PubSub:** Redis (for session caching and WebSocket scaling)
*   **Real-time:** Socket.IO
*   **AI/ML:** OpenAI Embeddings API (or equivalent Transformer model)
*   **Deployment:** Vercel (Frontend/Serverless), Supabase/Railway (Database)

<div style="page-break-after: always;"></div>

---

# CHAPTER 5 — SYSTEM DESIGN

## 5.1 High-Level Architecture

The platform utilizes a modern decoupled architecture. The React client acts as a Single Page Application (SPA) communicating over REST with an Express backend. The backend interfaces with external AI services for NLP and embeddings. Data is persisted in PostgreSQL, utilizing `pgvector` for semantic queries.

> **[ IMAGE REQUIRED: fig_high_level_architecture.png ]**
> *(Must Include: Frontend, Backend, AI Services, Database, Vector DB, Redis, WebSocket, Cloud Deployment)*

## 5.2 Database Design (ER Diagram)

The relational schema ensures data integrity while allowing for advanced vector queries.

> **[ IMAGE REQUIRED: fig_er_diagram.png ]**

*(Conceptual schema for 4th year level)*
```mermaid
erDiagram
    USER ||--o{ RESUME : uploads
    USER ||--o{ EMBEDDING : generates
    USER ||--o{ CONNECTION : has
    USER ||--o{ MESSAGE : sends
    USER ||--o{ REFERRAL : posts
    
    USER {
        uuid id PK
        string email
        string name
        string role
        string hashed_password
    }
    RESUME {
        uuid id PK
        uuid user_id FK
        text parsed_content
        text raw_file_url
    }
    EMBEDDING {
        uuid id PK
        uuid user_id FK
        vector vector_data
    }
    CONNECTION {
        uuid id PK
        uuid user1_id FK
        uuid user2_id FK
        string status
    }
    REFERRAL {
        uuid id PK
        uuid alumni_id FK
        string company
        string role
        text description
    }
```

## 5.3 Data Flow Diagram

> **[ IMAGE REQUIRED: fig_dfd_level0.png ]**

*(Level 0 DFD - Context Diagram)*
```mermaid
graph LR
    User([User/Student]) -- Uploads Profile/Resume --> System[Uni Connect System]
    System -- Returns Recommendations & Matches --> User
    Alumni([Alumni]) -- Posts Referrals --> System
    System -- Notifies Opportunities --> User
```

> **[ IMAGE REQUIRED: fig_dfd_level1.png ]**

*(Level 1 DFD - System Processes)*
```mermaid
graph TD
    User([User]) --> |1. Auth Data| Auth[Authentication Process]
    User --> |2. PDF Resume| Parsing[Resume Parsing Process]
    Parsing --> |Extracted Text| AI[AI Embedding Process]
    AI --> |Vector Data| DB[(Vector Database)]
    DB --> |Ann Search| Rec[Recommendation Process]
    Rec --> |Ranked Users| User
    User --> |Chat Messages| WS[WebSocket Chat Process]
    WS --> |Real-time Msgs| User
```

## 5.4 Recommendation Engine Design

The recommendation engine is a hybrid model. It primarily relies on **Cosine Similarity** between user vectors. 
When User A requests recommendations, the system retrieves User A's vector, and performs a nearest-neighbor query in PostgreSQL using the `<=>` operator (cosine distance). The semantic ranking is then adjusted by a business logic layer (e.g., filtering out already connected users).

> **[ IMAGE REQUIRED: fig_recommendation_engine.png ]**

## 5.5 Authentication Flow

Security is handled via stateless JWTs.

> **[ IMAGE REQUIRED: fig_auth_flow.png ]**
> *(Show: Signup → Email Verification → JWT → Session → Protected APIs)*

<div style="page-break-after: always;"></div>

---

# CHAPTER 6 — AI & MACHINE LEARNING MODULE

*This module elevates the project from a standard CRUD application to an intelligent infrastructure.*

## 6.1 Resume Parsing

Before AI can understand a user, it must read their data. The system utilizes PDF parsing libraries (like PyMuPDF or `pdf-parse` in Node) combined with OCR when necessary. The raw text is heavily noisy. We apply NLP preprocessing via regular expressions and lightweight NLP models (like spaCy) to extract meaningful entities, clean stop words, and isolate skills and project descriptions.

## 6.2 Embedding Generation

Raw text cannot be compared mathematically. We utilize high-dimensional vector embeddings (e.g., `text-embedding-3-small` via OpenAI). These models map words, sentences, and semantic concepts into an $N$-dimensional space. Because they are trained on vast corpora, the model understands that "React", "Vue", and "Frontend" belong closely together, whereas keyword matching does not.

## 6.3 Vector Database

Storing arrays of 1536 float numbers per user requires specialized indexing. We utilize **pgvector** within PostgreSQL. It provides Exact Nearest Neighbor search, but for scalability, we implement Approximate Nearest Neighbor (ANN) indices like HNSW (Hierarchical Navigable Small World). This drops search times from linear $O(N)$ to logarithmic $O(\log N)$ latency.

## 6.4 Recommendation Algorithm

The final recommendation is not just a raw vector distance. We implement a **Weighted Scoring Algorithm**:
*   **Semantic Score (Cosine Similarity):** 70% weight. How closely aligned are their technical trajectories?
*   **Graph Relationships:** 20% weight. Do they share mutual connections?
*   **Profile Completeness:** 10% weight. Penalizing empty or low-effort profiles to ensure high-quality recommendations.

> **[ IMAGE REQUIRED: fig_vector_similarity.png ]**
> *(Show: two vectors becoming close in embedding space based on conceptual meaning, e.g., "AI Researcher" near "Data Scientist" but far from "Civil Engineer")*

<div style="page-break-after: always;"></div>

---

# CHAPTER 7 — IMPLEMENTATION

## 7.1 Frontend Implementation

The client application is built with **React** (bootstrapped via Vite for rapid HMR). **Tailwind CSS** is used extensively to provide a highly polished, modern, premium aesthetic (avoiding standard bootstrap looks). Custom CSS variables are utilized to allow seamless switching between Light and Dark modes. 

## 7.2 Backend Implementation

The core API is a **Node.js / Express** monolith designed with modular controllers and routes. It serves RESTful endpoints for CRUD operations on profiles, connections, and referrals. It also orchestrates the calls to external AI APIs and handles the heavy lifting of database transactions securely.

## 7.3 Real-Time Communication

Traditional HTTP polling is too slow for chat. We implemented **Socket.IO** to establish persistent WebSocket connections between clients and the server. This allows bidirectional, event-driven communication for live typing indicators, instant messaging, and real-time online status updates.

## 7.4 Deployment

To ensure 99.9% uptime and zero-cost scaling for a university project, the architecture is deployed using modern serverless paradigms:
*   **Frontend & API Functions:** Vercel (Edge network, global CDN).
*   **Database:** Supabase or Neon (Serverless PostgreSQL with pgvector enabled).
*   **Storage:** Cloudinary or AWS S3 for profile images and resume PDFs.

> **[ IMAGE REQUIRED: fig_deployment_architecture.png ]**

<div style="page-break-after: always;"></div>

---

# CHAPTER 8 — TESTING

## 8.1 Functional Testing

Ensured all core workflows function as expected: user registration, profile updates, resume uploads, connecting with users, and sending messages. Anonymous guest testing was also conducted to verify restricted, read-only access flows.

## 8.2 API Testing

Comprehensive endpoint testing was conducted using **Postman**. We validated correct HTTP status codes (200 OK, 401 Unauthorized, 404 Not Found, 500 Server Error) and ensured JSON payloads matched expected schemas.

## 8.3 Security Testing

*   **Authentication:** Verified JWT expiration and signature validation.
*   **Authorization:** Ensured users cannot modify profiles or delete referrals belonging to other users.
*   **Sanitization:** Protected against SQL Injection and Cross-Site Scripting (XSS) by using parameterized queries (via Prisma/ORM) and input validation libraries.

## 8.4 Performance Testing

Load testing to ensure the serverless backend cold starts within acceptable thresholds and that the vector database can handle concurrent similarity searches without timing out.

> **[ IMAGE REQUIRED: table_test_cases.png ]**

<div style="page-break-after: always;"></div>

---

# CHAPTER 9 — RESULTS & OUTPUT

*Visual proof of the implemented scalable infrastructure.*

## 9.1 Resume Extraction Output
> **[ IMAGE REQUIRED: img_resume_extraction.png ]**
*(Screenshot showing raw PDF converted to clean JSON skills and projects)*

## 9.2 Recommendation Output
> **[ IMAGE REQUIRED: img_ai_recommendation.png ]**
*(Screenshot of the frontend displaying a 95% compatibility match between two users)*

## 9.3 User Dashboard
> **[ IMAGE REQUIRED: img_dashboard.png ]**
*(Screenshot of the main premium user interface)*

## 9.4 Real-Time Chat
> **[ IMAGE REQUIRED: img_chat_system.png ]**
*(Screenshot showing live WebSocket chat between a student and an alumni)*

## 9.5 Alumni Referral Page
> **[ IMAGE REQUIRED: img_referral_feed.png ]**
*(Screenshot of the job/referral board)*

<div style="page-break-after: always;"></div>

---

# CHAPTER 10 — SECURITY & SCALABILITY

To prepare Uni Connect for real-world production traffic, enterprise-level security and scaling practices were implemented:

*   **JWT Authentication:** Stateless, signed tokens ensure that scaling across multiple serverless instances requires no shared memory for sessions.
*   **Rate Limiting:** IP-based throttling prevents DDoS attacks and stops malicious actors from exhausting OpenAI API quotas.
*   **Environment Encryption:** All database URIs, JWT secrets, and AI API keys are injected via secure Environment Variables, never committed to version control.
*   **Horizontal Scaling:** Because the Express app (or Vercel functions) is stateless, the cloud provider can spin up hundreds of instances parallelly during peak loads (e.g., during a university hackathon announcement).
*   **Database Indexing:** B-Tree indexing on foreign keys, and HNSW indexing on vector embeddings ensures the database remains performant even as user count scales exponentially.

> **[ IMAGE REQUIRED: fig_security_pipeline.png ]**

---

# CHAPTER 11 — FUTURE SCOPE

While Uni Connect currently provides a robust foundation, future iterations could implement:
*   **Graph Neural Networks (GNN):** Moving beyond cosine similarity to analyze multi-hop relationships (e.g., "You both know X, and you both worked on Y").
*   **GitHub/LeetCode Integration:** Automatically fetching commits and algorithmic performance to enhance the embedding context beyond static resumes.
*   **Voice Networking Spaces:** Integrating WebRTC for spontaneous, audio-based networking rooms based on algorithmic topic generation.
*   **Startup Co-founder Matching Engine:** A specialized mode that strictly pairs business-oriented students with highly technical students seeking to build companies.

---

# CHAPTER 12 — CONCLUSION

Uni Connect successfully demonstrates the transition from traditional, keyword-driven networking directories to an intelligent, semantic compatibility ecosystem. By integrating Natural Language Processing, high-dimensional vector embeddings, and a multi-agent architectural pipeline, the platform solves the core issue of discovery within dense university environments. 

The implementation proves that AI-driven human compatibility matching is not only computationally feasible for a university platform but vastly superior to legacy explicit-graph platforms. As a scalable networking infrastructure, Uni Connect establishes a new standard for how students, alumni, and mentors can discover and interact with one another.

<div style="page-break-after: always;"></div>

---

# FINAL SECTIONS

## Bibliography

1.  Mikolov, T., et al. "Distributed Representations of Words and Phrases and their Compositionality." *Advances in Neural Information Processing Systems*, 2013.
2.  Vaswani, A., et al. "Attention Is All You Need." *Advances in Neural Information Processing Systems*, 2017.
3.  OpenAI Documentation. *Text Embeddings.* https://platform.openai.com/docs/guides/embeddings
4.  PostgreSQL `pgvector` Documentation. *Open-source vector similarity search for Postgres.* https://github.com/pgvector/pgvector
5.  Socket.IO Documentation. *Bidirectional and low-latency communication for every platform.* https://socket.io/docs/

## Appendix

### Appendix A: Key Technologies & Environment
*   Node.js (v18+)
*   React (v18+)
*   Vite
*   Tailwind CSS (v3+)

### Appendix B: Database Connection Sample
*(Simplified example of vector retrieval query)*
```sql
SELECT id, name, email, role, 1 - (embedding <=> '[...]') AS similarity
FROM users
WHERE role = 'alumni'
ORDER BY embedding <=> '[...]'
LIMIT 10;
```

### Appendix C: Screenshots & Links
*(Links to live Vercel deployment and GitHub repository if applicable)*
