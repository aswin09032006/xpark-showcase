# System Architecture

## Overview
XPARK follows a classic **MERN stack** (MongoDB, Express, React, Node.js) architecture, leveraging a microservices-inspired monolithic structure for simplicity and modularity. The backend serves a RESTful API consumed by the React frontend via Axios.

### High-Level Architecture
This diagram illustrates the flow of data between the client, server, and database, along with key external service mocks.

```mermaid
graph TD
    Client[Client (React/Vite)] -->|HTTP Requests| API_Gateway[API Gateway / Server (Express)]
    API_Gateway -->|Auth Check| JWT_Service[JWT Auth Service]
    API_Gateway -->|Data Access| Controllers[Controllers Layer]
    Controllers -->|Business Logic| Services[Service Layer (Mocked)]
    Services -->|Persist Data| DB[(MongoDB)]
    Services -->|Send Email| Email_Mock[Email Service Mock (Console)]
    
    subgraph "Frontend"
        Client 
    end

    subgraph "Backend"
        API_Gateway
        JWT_Service
        Controllers
        Services
        Email_Mock
    end

    subgraph "Database"
        DB
    end

    classDef component fill:#f9f,stroke:#333,stroke-width:2px;
    class Client,API_Gateway,DB component
```

## Authentication Flow

The system uses **JWT (JSON Web Tokens)** for stateless authentication.
- **Access Token**: Short-lived (15m), used for API access.
- **Refresh Token**: Long-lived (7d), used to obtain new access tokens.

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API as Backend API
    participant DB as Database

    User->>Frontend: Enters Credentials
    Frontend->>API: POST /api/auth/login
    API->>DB: Find User by Email
    DB-->>API: User Document (if found)
    API->>API: Verify Password (Bcrypt)
    
    alt Invalid Credentials
        API-->>Frontend: 401 Unauthorized
        Frontend-->>User: Show Error Message
    else Valid Credentials
        API->>API: Generate Access & Refresh Tokens
        API-->>Frontend: 200 OK { access, refresh, user }
        Frontend->>Frontend: Store Tokens (LocalStorage)
        Frontend-->>User: Redirect to Dashboard
    end

    Note over Frontend, API: Future requests include specific Header
    Frontend->>API: GET /api/protected-route (Authorization: Bearer Token)
    API->>API: Verify Token Signature
    alt Token Valid
        API-->>Frontend: 200 OK (Data)
    else Token Expired
        API-->>Frontend: 401 Unauthorized
        Frontend->>API: POST /api/auth/refresh (refreshToken)
        alt Refresh Valid
            API-->>Frontend: 200 OK { newAccessToken }
            Frontend->>API: Retry Original Request
        else Refresh Invalid
            API-->>Frontend: 403 Forbidden
            Frontend->>Frontend: Logout User
        end
    end
```

## Data Schema (Simplified)

Below is a simplified Entity-Relationship diagram focusing on the core `User` entity and its relationships (mocked for this showcase).

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string email
        string password
        string role "student, schooladmin, superadmin"
        string firstName
        string lastName
        boolean isVerified
        date createdAt
    }

    SCHOOL {
        ObjectId _id PK
        string name
        string address
    }

    GAME_PROGRESS {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId gameId FK
        number score
        boolean completed
    }

    USER ||--o{ GAME_PROGRESS : "tracks progress in"
    USER }|--|| SCHOOL : "belongs to (Simplified as String in Mock)"
```

## Folder Structure

The repository maintains a clear separation between the frontend and backend codebases.

```mermaid
graph TD
    Root[Project Root]
    Root --> Client[client/]
    Root --> Server[server/]
    Root --> Docs[docs/]

    subgraph "Backend Structure"
    Server --> Config[config/]
    Server --> Controllers[controllers/]
    Server --> Middleware[middleware/]
    Server --> Models[models/]
    Server --> Routes[routes/]
    Server --> Utils[utils/]
    end

    subgraph "Frontend Structure"
    Client --> Src[src/]
    Src --> Components[components/]
    Src --> Context[context/]
    Src --> Pages[pages/]
    Src --> Services[services/]
    end
```
