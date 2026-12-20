```markdown
# URL Shortener API Engine 🚀

A robust, high-performance URL shortener backend built with **Flask**, asynchronous-ready persistent pooling via **MongoDB**, and secured using **JWT (JSON Web Tokens)**. The application cleanly manages authenticated user spaces alongside anonymous tracking fallback options and is ready for production scaling via **Gunicorn**.

---

## 🌟 Key Features

* **Smart Redirection (`GET /<slug>`)**: Resolves high-speed tracking requests, increments real-time click counters utilizing MongoDB atomic updates (`$inc`), and executes native HTTP 302 redirects.
* **Hybrid Authentication Flow**: Seamlessly processes both registered user credentials and guest actions (`anonId`) using optional JWT payload extraction.
* **Intelligent URL Normalization**: Automatically repairs and cleans incoming links (e.g., upscaling `google.com` to `https://google.com/`), rendering them immune to standard text duplication errors.
* **Deep Database Serialization**: Includes custom recursive validation layers ensuring complex nested BSON Object IDs pass through standard JSON channels without throwing type errors.
* **Self-Optimizing Health Endpoint**: Serves a dynamic platform layout combined with deep heartbeat health monitoring checking connection dependencies.

---

## 🛠️ Technology Stack

* **Core Framework:** Python 3 + Flask
* **Database Driver:** PyMongo (MongoDB)
* **Authentication Platform:** Flask-JWT-Extended
* **Security Mechanics:** Bcrypt (Blowfish-based key-derivation password salting)
* **Identity Engine:** Nanoid (Secure, URL-friendly unique string generation)
* **Production Gateway:** Gunicorn WSGI

---

## 📋 Installation & Local Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/yourusername/url-shortener-api.git](https://github.com/yourusername/url-shortener-api.git)
cd url-shortener-api

```

### 2. Configure Virtual Environment (Recommended)

```bash
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

```

### 3. Install Required Packages

```bash
pip install -r requirements.txt

```

### 4. Configure Environmental System Variables

Create a `.env` file in your root workspace folder and populate it with your local or cloud keys:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/URL?retryWrites=true&w=majority
JWT_SECRET_KEY=super-secret-random-passphrase-string-here

```

### 5. Fire Up the Development Server

```bash
flask run --debug

```

Your service will begin listening locally at `http://127.0.0.1:5000/`.

---

## 📑 API Architecture Matrix

### 🟢 Public System / System Directory

| Route | Method | Access Type | Description |
| --- | --- | --- | --- |
| `/` | `GET` | Public | Dynamic API layout tree, health heartbeat check, and database connection assessment. |
| `/<slug>` | `GET` | Public | Captures URL route parameters, records link clicks, and redirects the client to the underlying long URL destination. |

### 🔵 User Authentication Management

| Route | Method | Access Type | Request Payload Defaults |
| --- | --- | --- | --- |
| `/register` | `POST` | Public | `{"username": "John", "email": "john@test.com", "password": "securepassword"}` |
| `/login` | `POST` | Public | `{"email": "john@test.com", "password": "securepassword"}` -> Returns Bearer Token. |
| `/user` | `POST` | **JWT Required** | None (Expects `Authorization: Bearer <token>` Header) |

### 🟡 Core Shortener Engine

| Route | Method | Access Type | Request Payload Defaults |
| --- | --- | --- | --- |
| `/shorten` | `POST` | *JWT Optional* | `{"longUrl": "google.com", "slug": "customName" (Optional), "anonId": "guest_abc" (Optional)}` |
| `/get-urls` | `POST` | *JWT Optional* | `{"anonId": "guest_abc" (Used only if Bearer Token is missing)}` |

---

## ☁️ Render Deployment Blueprints

When launching your code to **Render Web Services**, reference these configurations to prevent configuration-level failures:

1. **Environment Runtime:** `Python`
2. **Build Execution Rule:** `pip install -r requirements.txt`
3. **Application Boot Initialization Line:** `gunicorn app:app` *(Replace the first `app` if your root Python script name differs)*
4. **Active Environmental Secret Keys:** Make sure to append your production `MONGODB_URI` and `JWT_SECRET_KEY` inside Render's **Advanced Configuration Environment Variables Panel**.

---

## 🔒 License

Distributed under the MIT License. See `LICENSE` for more information.

```

```