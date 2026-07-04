# Oxygène FM 2.0 Backend API

Welcome to the backend API for **Oxygène FM 2.0**. This service is built using the **FastAPI** web framework, backed by **MongoDB** (using the asynchronous **Motor** driver), and integrated with **Google Gemini AI** and **Edge-TTS** for intelligent article summary, translation, text-to-speech, and automated comment moderation.

---

## Table of Contents
1. [Technology Stack](#technology-stack)
2. [Codebase Architecture & Directory Structure](#codebase-architecture--directory-structure)
3. [Database Architecture & Indexes](#database-architecture--indexes)
4. [Detailed Business Logic & Flows](#detailed-business-logic--flows)
   - [Authentication & Identity Management](#authentication--identity-management)
   - [AI-Driven Comment Moderation & Auto-Ban Policy](#ai-driven-comment-moderation--auto-ban-policy)
   - [Cache-Aside AI & TTS Services](#cache-aside-ai--tts-services)
   - [Recording & Audio Uploads](#recording--audio-uploads)
   - [Sharing & URL Normalization](#sharing--url-normalization)
5. [CLI & Utility Scripts](#cli--utility-scripts)
6. [API Endpoint Reference](#api-endpoint-reference)
7. [Local Setup & Installation](#local-setup--installation)

---

## Technology Stack

The backend leverage the following primary libraries and frameworks:

*   **FastAPI (v0.136.3)**: High-performance, async-first Python web framework for building APIs.
*   **Uvicorn (v0.48.0)**: Lightning-fast ASGI server implementation.
*   **Motor (v3.7.1) / PyMongo (v4.17.0)**: Asynchronous driver for MongoDB.
*   **Google GenAI SDK (v0.3.0+)**: Utilizes the `gemini-2.5-flash` model for summarization, translation, and text moderation.
*   **Edge-TTS (v6.1.12)**: Free, high-quality, realistic text-to-speech generator for Arabic (MSA), French, and English neural voices.
*   **Cloudinary (v1.40.0+)**: External cloud hosting for user avatar images and generated speech/audio recordings.
*   **Bcrypt & Python-Jose**: Hashing passwords using blowfish-based salting and issuing secure JSON Web Tokens (JWT) for authentication.
*   **Pydantic (v2)**: Robust data parsing, validation, and schema definitions.

---

## Codebase Architecture & Directory Structure

The project follows a modular **Controller-Service-Repository** pattern. This separates database operations, business policies, and HTTP request routing, ensuring the application is easy to scale and test.

```
e:\oxygene-fm-backend
├── app/
│   ├── ai/                      # Summarize, translate, speech, and AI caching
│   │   ├── cache_service.py     # MongoDB cache-aside operations
│   │   ├── gemini_service.py    # Google GenAI model calls (gemini-2.5-flash)
│   │   ├── router.py            # AI router endpoints
│   │   ├── schemas.py           # Pydantic schemas for AI inputs/outputs
│   │   ├── service.py           # Orchestrator for cache-lookup/generation logic
│   │   └── tts_service.py       # edge-tts audio synthesis
│   │
│   ├── core/                    # Core configurations & shared dependencies
│   │   ├── config.py            # Environment variable loading & settings
│   │   ├── database.py          # MongoDB client and collection initialization
│   │   ├── deps.py              # Router dependency injection (e.g. require_admin)
│   │   ├── security.py          # Hashing (bcrypt) & JWT operations (encode/decode)
│   │   └── cloudinary_client.py # Cloudinary setup and async file uploader helper
│   │
│   ├── models/                  # Empty placeholder files (database structures are schemas)
│   │
│   ├── repositories/            # Data Access Layer (raw MongoDB queries)
│   │   ├── user_repository.py      # Users CRUD, warning counts, bans, and indexes
│   │   ├── comment_repository.py   # Comment CRUD, spam counters, page lists
│   │   ├── moderation_repository.py# Automated moderation audits and warning count stats
│   │   ├── favorite_repository.py  # User bookmark tracking
│   │   ├── rating_repository.py    # Article ratings, aggregate stars aggregations
│   │   ├── record_repository.py    # Recorded/Uploaded audio files metadata persistence
│   │   └── share_repository.py     # Platform shares counters and aggregates
│   │
│   ├── routers/                 # API Controllers (Request validation, route mappings)
│   │   ├── auth.py              # Auth (register, login, change-password, Google Sign-In)
│   │   ├── users.py             # User profile, account deletion, and avatars
│   │   ├── comments.py          # Comments submit, view, delete, and admin overrides
│   │   ├── favorites.py         # Bookmarks CRUD and user favorite status checks
│   │   ├── ratings.py           # Article rating submit, fetch aggregates, and delete
│   │   ├── records.py           # Speech recording upload and listing
│   │   ├── shares.py            # Sharing tracking and platform stats
│   │   └── admin.py             # Admin endpoints (list users, unban accounts)
│   │
│   ├── schemas/                 # Pydantic validation schemas
│   │   ├── user.py
│   │   ├── comment.py
│   │   ├── favorite.py
│   │   ├── rating.py
│   │   ├── record.py
│   │   └── share.py
│   │
│   └── main.py                  # API lifespans, middleware CORS configuration, router imports
│
├── scripts/                     # Operational CLI scripts
│   ├── add_admin.py             # Directly create an administrator account
│   └── promote_admin.py         # Promote an existing email address to admin role
│
├── requirements.txt             # Project library requirements
├── Procfile                     # Heroku / Dokku deployment config
└── runtime.txt                  # Python version target
```

---

## Database Architecture & Indexes

The application uses **MongoDB** as its primary store. Since MongoDB is document-based, the schema definitions are handled dynamically in code through repositories and enforced at the API border by Pydantic. 

### Collection Schemas & Shapes

#### 1. `users`
Tracks individual user details, authentication methods, profile data, and moderator warnings.
```json
{
  "_id": "ObjectId",
  "name": "string (unique display name)",
  "email": "string (lowercase, unique)",
  "hashed_password": "string | null (null for Google provider)",
  "provider": "string | null (e.g. 'google')",
  "google_id": "string | null",
  "is_email_verified": "boolean",
  "is_active": "boolean",
  "role": "string ('user' | 'admin')",
  "bio": "string | null",
  "avatar_url": "string | null (Cloudinary secure URL)",
  "avatar_public_id": "string | null",
  "phone": "string | null",
  "sexe": "string | null ('H' | 'F')",
  "adresse": "string | null",
  "is_banned": "boolean",
  "ban_reason": "string | null",
  "banned_at": "ISODate | null",
  "warning_count": "integer",
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

#### 2. `comments`
Stores article comments along with user markers and moderation metadata.
```json
{
  "_id": "ObjectId",
  "user_id": "string (User ID reference)",
  "username": "string (cached display name)",
  "article_url": "string (normalized target article URL)",
  "article_title": "string",
  "content": "string (sanitized HTML)",
  "status": "string ('approved' | 'pending_review' | 'rejected')",
  "toxicity_score": "double | null (assigned by Gemini)",
  "moderation_category": "string | null (e.g. 'hate_speech')",
  "created_at": "ISODate",
  "updated_at": "ISODate | null"
}
```

#### 3. `moderation_logs`
An immutable audit trail of automated moderation actions.
```json
{
  "_id": "ObjectId",
  "comment_id": "string (Comment ID reference)",
  "user_id": "string (User ID reference)",
  "action": "string ('approved' | 'flagged_for_review' | 'warning' | 'banned')",
  "category": "string (violation type)",
  "toxicity_score": "double",
  "reason": "string (context from the AI)",
  "created_at": "ISODate"
}
```

#### 4. `favorites`
Pairs user IDs with bookmarked external article IDs.
```json
{
  "_id": "ObjectId",
  "user_id": "string",
  "article_id": "string (article identifier)",
  "created_at": "ISODate"
}
```

#### 5. `ratings`
Stores user ratings for scraped articles (enforces unique rating per user per article).
```json
{
  "_id": "ObjectId",
  "user_id": "string",
  "article_url": "string (normalized)",
  "rating": "integer (1 to 5)",
  "created_at": "ISODate",
  "updated_at": "ISODate | null"
}
```

#### 6. `records`
Tracks metadata for audio files recorded directly in the app or manually uploaded by the user.
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId | string",
  "user_name": "string",
  "source": "string ('recording' | 'upload')",
  "file_url": "string (Cloudinary audio URL)",
  "cloudinary_public_id": "string",
  "resource_type": "string ('video')",
  "format": "string (e.g., 'mp3', 'm4a')",
  "original_filename": "string | null",
  "duration_seconds": "double | null",
  "created_at": "ISODate"
}
```

#### 7. `article_shares`
Records platforms and share timestamps for articles.
```json
{
  "_id": "ObjectId",
  "user_id": "string",
  "article_url": "string",
  "article_title": "string",
  "platform": "string (WhatsApp, Facebook, copy_link, etc.)",
  "shared_at": "ISODate"
}
```

#### 8. `ai_cache`
Stores generated translation texts, summaries, and TTS voiceovers to minimize API latency and pricing costs.
```json
{
  "_id": "ObjectId",
  "articleUrl": "string (unique identifier key)",
  "type": "string ('summary' | 'translation' | 'audio')",
  "language": "string | null (e.g. 'ar' | 'fr' | 'en')",
  "summary": "string | null",
  "translatedText": "string | null",
  "audioUrl": "string | null",
  "duration": "double | null",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

### Database Indexes

To guarantee data consistency, fast lookups, and fast aggregation queries, the database establishes several indexes on launch (see `app/core/database.py`):

| Collection | Name | Keys | Attributes | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **`users`** | `users_email_unique` | `email` (ASC) | Unique | Quick login lookup, email uniqueness. |
| **`comments`** | `comments_article_url_index` | `article_url` (ASC) | - | Fast retrieval of comments for an article. |
| | `comments_user_id_index` | `user_id` (ASC) | - | Find comments by author. |
| | `comments_created_at_index` | `created_at` (DESC) | - | Order comments chronologically. |
| | `comments_spam_check_index` | `user_id`, `article_url`, `created_at` (DESC) | - | Spam guard lookup. |
| **`favorites`** | `favorites_user_article_unique` | `user_id`, `article_id` | Unique | One favorite bookmark per user per article. |
| | `favorites_user_id_index` | `user_id` (ASC) | - | List bookmarks for a user. |
| **`ratings`** | `ratings_user_article_unique_index`| `user_id`, `article_url` | Unique | One rating per user per article. |
| **`records`** | `records_user_id_index` | `user_id` (ASC) | - | Retrieve user's uploads. |
| | `records_created_at_index` | `created_at` (DESC) | - | Order recordings chronologically. |
| **`article_shares`** | `shares_user_url_platform_index` | `user_id`, `article_url`, `platform` | - | Platform sharing statistics logs. |
| **`ai_cache`** | `idx_url_type` | `articleUrl`, `type` | Sparse | Fast cache hits lookup (summary). |
| | `idx_url_type_lang` | `articleUrl`, `type`, `language` | Sparse | Fast language-specific cache lookup (translation, TTS). |

---

## Detailed Business Logic & Flows

### Authentication & Identity Management

1.  **Standard Hashed Accounts**:
    *   Passwords are limited to **72 bytes** maximum (to prevent bcrypt truncation issues).
    *   Hashed via `bcrypt.hashpw` with a random salt during register, and checked using `bcrypt.checkpw` on login.
2.  **Google OAuth2 Federated Login**:
    *   Receives `id_token` from front-end applications (Android / Web).
    *   Verifies signature and token credentials through `google.auth.transport.requests`.
    *   Enforces strict client-audience checks (`aud` must match `settings.GOOGLE_WEB_CLIENT_ID`) and requires that Google certifies the email is verified.
    *   **Account Linking Strategy**: If the email already exists under standard sign-up, the system updates the record setting `provider="google"`, hooks up the `google_id`, sets `is_email_verified=True`, and permits passwordless authentication going forward.
3.  **Avatars & Cloudinary Transformation**:
    *   Avatar file types are strictly limited (`jpeg`, `png`, `webp`, `jpg`) under 5MB.
    *   Uploaded directly to Cloudinary using a stable unique naming convention (`avatar_{user_id}`).
    *   On return, the URL is reformatted dynamically to inject dynamic crop and scale operations:
        `.../image/upload/c_fill,w_300,h_300,q_auto,f_auto/...`
        This ensures avatars are served optimized, cropped, and scaled by Cloudinary's CDN.

---

### AI-Driven Comment Moderation & Auto-Ban Policy

To maintain a healthy, professional community space, article comments are filtered by a strict three-tier automated moderator workflow:

```mermaid
graph TD
  A[User Submits Comment] --> B[Sanitize: Strip HTML & Trim]
  B --> C[Spam Guard: Check if > 5 comments per article/hour]
  C -- Exceeded --> D[Abort: 429 Too Many Requests]
  C -- Safe --> E[Classify content using gemini-2.5-flash]
  E --> F{Toxicity Score}
  F -- "Score < 0.40" --> G[Status: Approved]
  F -- "0.40 <= Score < 0.75" --> H[Status: Pending Review]
  F -- "Score >= 0.75" --> I{Active Warnings in last 90 days?}
  I -- 0 Warnings --> J[Send Warning & increment warning_count]
  I -- >= 1 Warning --> K[Ban user account]
```

1.  **Input Cleanse & Sanitization**:
    *   HTML tags are stripped out completely via regex `re.sub(r'<[^>]+>', '', content)` to block Cross-Site Scripting (XSS).
2.  **Anti-Spam Filter**:
    *   Checks if the user has posted more than **5 comments** for the same article in the last **60 minutes**. If so, it raises an HTTP 429 Too Many Requests error.
3.  **Gemini AI Classification**:
    *   The comment content is sent to `gemini-2.5-flash` with system prompt templates specifying strict output parsing formats:
        ```json
        {
          "is_violation": true,
          "category": "hate_speech",
          "toxicity_score": 0.85,
          "reason": "Hate speech targeting nationality."
        }
        ```
    *   **Three Action Zones**:
        *   **Zone A (Approved)**: `toxicity_score < 0.40`. The comment is published immediately.
        *   **Zone B (Flagged for Review)**: `0.40 <= toxicity_score < 0.75`. The comment is stored with `status="pending_review"`. It is hidden from standard API users but displayed to its author and listed on the admin panel.
        *   **Zone C (Violating & Escalation)**: `toxicity_score >= 0.75`. The comment is immediately marked `rejected`. The system then performs an escalation check:
            *   *First Offense*: If the user has `0` warnings, the system logs a warning, increments `warning_count` on the user, and throws a 400 Bad Request containing the AI violation reason.
            *   *Second Offense*: If the user has `1` or more warnings, they are automatically banned (`is_banned=True`, status updated with the ban category). They are logged out, and any subsequent authenticated requests are blocked.
4.  **Admin Override**:
    *   Administrators can fetch comments marked `pending_review` and override them to `approved` or `rejected` via `/api/comments/admin/{comment_id}/override`.

---

### Cache-Aside AI & TTS Services

AI features (Summary, Translation, TTS) are computationally heavy. To minimize latency and Google Gemini/Cloudinary API bills, the backend implements a **Cache-Aside Caching Strategy**:

```
Client Request -> Check MongoDB 'ai_cache' Collection
                        │
         ┌──────────────┴──────────────┐
         ▼                             ▼
   [Cache HIT]                    [Cache MISS]
   Return cached text         Call Gemini/Edge-TTS
   immediately (cached=True)   Save to 'ai_cache'
                              Return response (cached=False)
```

1.  **Summarize (`/api/ai/summarize`)**:
    *   Request provides the article URL, title, and body.
    *   If cached (keyed by article URL and `type="summary"`), returns it.
    *   Otherwise, calls `gemini-2.5-flash` to write a 3 to 5 point summary in Arabic using bullet symbols (`•`), then stores the result in MongoDB.
2.  **Translate (`/api/ai/translate`)**:
    *   Enforces translation to `ar`, `fr`, or `en`.
    *   Cache lookup is keyed by `articleUrl`, `type="translation"`, and `language`.
    *   On a miss, calls `gemini-2.5-flash` to translate, preserving paragraph breaks, numbers, dates, and proper nouns.
3.  **Read Aloud / Text-To-Speech (`/api/ai/read`)**:
    *   Cache lookup is keyed by `articleUrl`, `type="audio"`, and `language`.
    *   On a miss, sanitizes text and generates a high-quality speech MP3 file via `edge_tts` using neural voices:
        *   **Arabic**: `ar-SA-ZariyahNeural` (female)
        *   **French**: `fr-FR-DeniseNeural` (female)
        *   **English**: `en-US-JennyNeural` (female)
    *   Calculates approximate speech duration based on a 150-word-per-minute average.
    *   Uploads the generated file to Cloudinary with a stable ID (`oxygene_tts/{sha256_hash}`) and caches the secure URL and duration.

---

### Recording & Audio Uploads

Users can upload audio files recorded on their devices or manually imported:
1.  **Format Constraints**: Strictly validates MIME types (`audio/mpeg`, `audio/mp4`, `audio/x-m4a`, `audio/3gpp`, `video/mp4`).
2.  **Size Limits**: Restricts files to **25 MB** maximum, reading streams in chunks.
3.  **Hosting**: Uploads files to Cloudinary using `resource_type="video"` (Cloudinary's requirement for processing audio and video files).
4.  **Tracking**: Saves the file URL, duration, original filename, format, and user credentials to the database.

---

### Sharing & URL Normalization

The system provides sharing analytics and deep link formatting:
*   **Tracking**: Tracks article shares across platforms (WhatsApp, Facebook, Messenger, Telegram, Email, copy_link, Instagram, or custom targets).
*   **URL Normalization**: Cleanses tracking parameters (`utm_source`, `utm_campaign`, `fbclid`, `gclid`, etc.) to prevent duplicate database stats.
*   **Aggregates**: Computes total share counts and platform breakdowns on request.

---

## CLI & Utility Scripts

Two main scripts are provided in the `/scripts` directory for database administration:

### 1. Create Administrator Account
Allows creating a new admin account with a secure default password:
```bash
python scripts/add_admin.py <email> <display_name>
```
*Note: This creates a user record and elevates its role to `"admin"`. The default password set is `"Nada475869"`.*

### 2. Promote Existing User to Admin
Promotes an existing user account to the administrator role by email:
```bash
python scripts/promote_admin.py <user_email>
```

---

## API Endpoint Reference

All routes are prefixed with `/api`. Authentication is passed via standard Bearer Tokens: `Authorization: Bearer <JWT_TOKEN>`.

### Authentication & Users
| Method | Path | Auth | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/auth/register` | Public | `UserCreate` | Register a standard username/email account. |
| **POST** | `/auth/login` | Public | `UserLogin` | Standard account login. Returns access token + profile. |
| **POST** | `/auth/token` | Public | Form Urlencoded | OAuth2 compatible password login (OAuth2PasswordRequestForm). |
| **POST** | `/auth/google` | Public | `GoogleLoginRequest` | Exchange a Google ID Token for an Oxygene FM token. |
| **POST** | `/auth/logout` | Token | None | Log out current user token. |
| **POST** | `/auth/change-password` | Token | `PasswordChange` | Update password. Google accounts are blocked. |
| **GET** | `/users/me` | Token | None | Fetch profile data. |
| **PATCH** | `/users/me` | Token | `UserUpdate` | Update display name and bio. |
| **POST** | `/users/me/avatar` | Token | Multipart Form File | Upload and crop user profile picture to Cloudinary. |
| **DELETE** | `/users/me` | Token | None | Delete user account and cascade delete bookmarks/shares. |

### Comments & Moderation
| Method | Path | Auth | Query / Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/comments/` | Token | `CommentCreate` | Create a comment. Runs spam guard and Gemini moderation. |
| **GET** | `/comments/article` | Optional | `article_url`, `page`, `page_size` | Get article comments. Shows only approved comments (plus current user's pending comments if token is provided). |
| **PUT** | `/comments/comment/{comment_id}` | Token | `CommentUpdate` | Edit the body of a comment owned by the caller. |
| **DELETE** | `/comments/comment/{comment_id}`| Token | None | Delete comment owned by the caller. |
| **GET** | `/comments/admin/pending-review` | Admin | `page`, `page_size` | Fetch list of comments flagged by AI awaiting moderation. |
| **POST** | `/comments/admin/{comment_id}/override` | Admin | `OverrideRequest` | Approve or reject a flagged comment. |

### Favorites & Bookmarks
| Method | Path | Auth | Path / Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/favorites/` | Token | None | List all user bookmarked favorites. |
| **POST** | `/favorites/` | Token | `FavoriteCreate` | Add article ID to bookmarks. |
| **GET** | `/favorites/{article_id}/status` | Token | None | Check if an article is bookmarked. |
| **DELETE** | `/favorites/{article_id}` | Token | None | Unbookmark an article. |

### Article Ratings
| Method | Path | Auth | Query / Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/ratings/` | Token | `RatingCreate` | Rate an article (1 to 5 stars) or update existing rating. |
| **GET** | `/ratings/` | Optional | `article_url` | Get rating stats (average, total counts, and user's score). |
| **DELETE** | `/ratings/` | Token | `article_url` | Delete user's rating for an article. |

### Shares & Tracking
| Method | Path | Auth | Query / Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/shares/track` | Token | `ShareCreate` | Log a share event for an article URL. |
| **POST** | `/shares/link` | Token | `article_url` (Query) | Clean tracking parameters from URL and return shareable link. |
| **GET** | `/shares/me` | Token | None | Fetch user's share history (last 100 shares). |
| **GET** | `/shares/stats` | Public | `article_url` (Query) | Get total shares and breakdown by platform for an article. |

### Audio Uploads & Recording
| Method | Path | Auth | Query / Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/records/recording` | Token | Multipart Form File | Upload audio from in-app recorded voice file. |
| **POST** | `/records/upload` | Token | Multipart Form File | Upload manual audio file. |
| **GET** | `/records` | Token | `skip`, `limit` | Get paginated global list of all recordings. |
| **GET** | `/records/me` | Token | `skip`, `limit` | Get paginated list of user's own recordings. |

### AI Tools (Caching Enabled)
| Method | Path | Auth | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/ai/summarize` | Public | `SummarizeRequest` | Summarize article text into Arabic bullets (Gemini). |
| **POST** | `/ai/translate` | Public | `TranslateRequest` | Translate article title and body (Gemini). |
| **POST** | `/ai/read` | Public | `ReadRequest` | Synthesize neural voiceover audio for article (Edge-TTS). |

### Administration & Operations
| Method | Path | Auth | Path / Query | Description |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/admin/me` | Admin | None | Lightweight route checking for administrator privileges. |
| **POST** | `/admin/users/{user_id}/unban` | Admin | None | Lift a ban on a user account and clear warning counts. |
| **GET** | `/admin/users` | Admin | `page`, `page_size` | List all accounts, sorted by creation date. |
| **GET** | `/admin/users/banned` | Admin | `page`, `page_size` | List all banned accounts, sorted by ban date. |

---

## Local Setup & Installation

### Prerequisite Setup
*   **Python**: Recommended `v3.11` or `v3.12`.
*   **MongoDB**: An active MongoDB server or standard MongoDB Atlas cluster URL.
*   **Cloudinary Account**: Cloud name, api key, and secret.
*   **Gemini API Key**: From Google AI Studio.

### 1. Clone & Set Environment Variables
Create a `.env` file in the root of the project:
```ini
MONGODB_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority
DATABASE_NAME=oxygene_fm

SECRET_KEY=generate-a-secure-random-secret-key-phrase
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=43200

GOOGLE_WEB_CLIENT_ID=your-google-web-client-id-here
GOOGLE_ANDROID_CLIENT_ID=your-google-android-client-id-here

CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

GEMINI_API_KEY=your-google-gemini-api-key
```

### 2. Configure Virtual Environment & Install Packages
```bash
# Create virtual environment
python -m venv .venv

# Activate virtual environment (Windows)
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Run Dev Server
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Once started, the Swagger interactive documentation is served at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).
