from flask import Flask, request, jsonify, redirect
from pymongo import MongoClient
from dotenv import load_dotenv
from flask_cors import CORS 
import os
import re
import bcrypt
import hashlib
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity, verify_jwt_in_request
from flask_jwt_extended import create_access_token
from bson import ObjectId
from nanoid import generate
from datetime import datetime, timedelta
from utils import make_proper_url, normalize_mongo_doc
import uuid
from functools import wraps

load_dotenv()

app = Flask(__name__)
CORS(app)

client = MongoClient(os.getenv("MONGODB_URI"))
database = client["URL"]

user_collection = database["users"]
url_collection = database["shortUrl"]
analytics_collection = database["analytics"]

app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=7)

jwt = JWTManager(app)

@jwt.expired_token_loader
def my_expired_token_callback(jwt_header, jwt_payload):
    return jsonify({
        "Status": 401,
        "sub_status": "token_expired",
        "Message": "Your token has expired. Please log in again."
    }), 401

@jwt.invalid_token_loader
def my_invalid_token_callback(error_string):
    return jsonify({
        "Status": 422,
        "sub_status": "token_invalid",
        "Message": f"Invalid token format: {error_string}"
    }), 422

EMAIL_REGEX = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'

def record_click(url_id, req):
    """Record advanced analytics: Bots, Unique Users, and Peak Times"""
    ua = req.user_agent
    ua_string = ua.string.lower() if ua.string else ""
    
    # 1. Bot Detection
    known_bots = ['bot', 'spider', 'crawler', 'curl', 'wget', 'postman', 'insomnia', 'python-requests']
    is_bot = any(bot in ua_string for bot in known_bots)
    
    # 2. Unique Visitor Hashing (Privacy-friendly IP + UA hash)
    ip_address = req.headers.get('X-Forwarded-For', req.remote_addr)
    visitor_hash = hashlib.sha256(f"{ip_address}-{ua_string}".encode('utf-8')).hexdigest()
    
    # 3. Device detection
    is_mobile = ua.platform in ['android', 'iphone', 'ipad', 'symbian', 'blackberry']
    
    now = datetime.utcnow()

    analytics_data = {
        "url_id": ObjectId(url_id),
        "timestamp": now,
        "hour_of_day": now.hour,            # Extracted for peak time analysis
        "day_of_week": now.strftime("%A"),  # Extracted for peak day analysis
        "visitor_id": visitor_hash,
        "is_bot": is_bot,
        "ip_address": ip_address,
        "referrer": req.referrer if req.referrer else 'Direct',
        "browser": ua.browser.capitalize() if ua.browser else "Unknown",
        "platform": ua.platform.capitalize() if ua.platform else "Unknown",
        "device": "Mobile" if is_mobile else "Desktop"
    }
    analytics_collection.insert_one(analytics_data)
# === Routes ===
@app.route("/")
def home():
    db_status = "Healthy"
    try:
        client.admin.command('ping')
    except Exception:
        db_status = "Unhealthy/Disconnected"

    return jsonify({
        "Status": 200,
        "AppName": "URL Shortener API Engine",
        "Health": {
            "API_Status": "Running",
            "Database_Status": db_status
        },
        "Endpoints": {
            "Authentication": {
                "/register": "POST - Register a new account (Public)",
                "/login": "POST - Authenticate credentials and receive Bearer Token (Public)"
            },
            "URL Engine": {
                "/shorten": "POST - Shorten a target link. Accepts body parameters: longUrl, slug (optional), anonId (optional). (JWT Optional)",
                "/get-urls": "POST - Fetch all created links using active account context or fallback anonId. (JWT Optional)",
                "/<slug>": "GET - Access short link parameter path directly to record clicks and redirect to long target. (Public)"
            },
            "URL Management": {
                "/url/<id>": "GET - Get URL details by ID. (JWT Optional)",
                "/url/<id>/edit": "PUT - Edit URL details. (JWT Required)",
                "/url/<id>/delete": "DELETE - Delete URL. (JWT Required)"
            },
            "Analytics": {
                "/url/<id>/analytics": "GET - Get detailed analytics for URL. (JWT Required)",
                "/analytics/dashboard": "GET - Get analytics summary for dashboard. (JWT Required)"
            },
            "Account Management": {
                "/user": "POST - View currently logged-in account metadata. (JWT Required)"
            }
        }
    }), 200

@app.post("/register")
def register():
    data = request.json
    username = data.get("username", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password or not username:
        return jsonify({
            "Status": 400,
            "Message": "Missing required fields"
        }), 400
    
    if not re.match(EMAIL_REGEX, email):
        return jsonify({
            "Status": 400,
            "Message": "Invalid email format"
        }), 400
    
    if len(password) < 8:
        return jsonify({
            "Status": 400,
            "Message": "Password must be at least 8 characters"
        }), 400

    existingUser = user_collection.find_one({"email": email})
    if existingUser:
        return jsonify({
            "Status": 409,
            "Message": "Email already registered"
        }), 409

    hashedPass = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

    user = user_collection.insert_one({
        "username": username,
        "email": email,
        "password": hashedPass,
        "created_at": datetime.utcnow(),
        "plan": "free",
        "total_urls": 0
    })

    return jsonify({
        "Status": 201,
        "Message": "Account created successfully"
    }), 201

@app.post("/login")
def login():
    data = request.json
    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "Status": 401,
            "Message": "Missing credentials"
        }), 401
    
    if not re.match(EMAIL_REGEX, email):
        return jsonify({
            "Status": 400,
            "Message": "Invalid email format"
        }), 400

    existingUser = user_collection.find_one({"email": email})
    if not existingUser:
        return jsonify({
            "Status": 401,
            "Message": "Invalid credentials"
        }), 401

    check = bcrypt.checkpw(password.encode('utf-8'), existingUser["password"])
    if check:
        token = create_access_token(identity=str(existingUser.get("_id")))
        return jsonify({
            "Status": 200,
            "Message": "Login successful",
            "token": token
        }), 200

    return jsonify({
        "Status": 401,
        "Message": "Invalid credentials"
    }), 401

@app.post("/shorten")
@jwt_required(optional=True)
def shorten():
    data = request.json
    url = data.get("longUrl", "").strip()
    slug = data.get("slug", "").strip() if data.get("slug") else None
    anonId = data.get("anonId", "").strip() if data.get("anonId") else None
    
    if not url:
        return jsonify({
            "Status": 400,
            "Message": "URL is required"
        }), 400

    # Validate URL
    if not url.startswith(('http://', 'https://')):
        return jsonify({
            "Status": 400,
            "Message": "URL must start with http:// or https://"
        }), 400

    # Check custom slug availability
    if slug:
        existing = url_collection.find_one({"slug": slug})
        if existing:
            return jsonify({
                "Status": 409,
                "Message": "Custom slug already in use"
            }), 409

    cleanUrl = make_proper_url(url)
    final_slug = slug if slug else generate(size=6)

    jwt_identity = get_jwt_identity()
    
    if jwt_identity:
        user_id = ObjectId(jwt_identity)
        # Update user's URL count
        user_collection.update_one(
            {"_id": user_id},
            {"$inc": {"total_urls": 1}}
        )
    elif anonId:
        user_id = anonId
    else:
        user_id = str(uuid.uuid4())

    url_data = {
        "longUrl": cleanUrl,
        "slug": final_slug,
        "user_id": user_id,
        "clicks": 0,
        "created_at": datetime.utcnow(),
        "expires_at": None,  # For future expiration feature
        "is_active": True
    }

    result = url_collection.insert_one(url_data)

    return jsonify({
        "Status": 201,
        "Message": "URL shortened successfully",
        "url": {
            "id": str(result.inserted_id),
            "longUrl": cleanUrl,
            "slug": final_slug,
            "shortUrl": f"{request.host_url}{final_slug}",
            "clicks": 0,
            "created_at": url_data["created_at"].isoformat()
        }
    }), 201

@app.post("/get-urls")
@jwt_required(optional=True)
def getUrls():
    data = request.json or {}
    anonId = data.get("anonId")

    jwt_identity = get_jwt_identity()
    
    if jwt_identity:
        user_id = ObjectId(jwt_identity)
    elif anonId:
        user_id = anonId
    else:
        return jsonify({
            "Status": 400,
            "Message": "User ID required"
        }), 400

    urls = list(url_collection.find({"user_id": user_id}))
    
    formatted_urls = [{
        "id": str(url["_id"]),
        "longUrl": url["longUrl"],
        "slug": url["slug"],
        "shortUrl": f"{request.host_url}{url['slug']}",
        "clicks": url.get("clicks", 0),
        "created_at": url.get("created_at"),
        "is_active": url.get("is_active", True)
    } for url in urls]

    return jsonify({
        "Status": 200,
        "urls": formatted_urls
    })

@app.route("/url/<url_id>", methods=["GET"])
@jwt_required(optional=True)
def get_url_details(url_id):
    try:
        url_obj = url_collection.find_one({"_id": ObjectId(url_id)})
    except:
        return jsonify({"Status": 400, "Message": "Invalid URL ID"}), 400
    
    if not url_obj:
        return jsonify({"Status": 404, "Message": "URL not found"}), 404

    jwt_identity = get_jwt_identity()
    is_owner = False
    
    if jwt_identity:
        is_owner = str(url_obj["user_id"]) == jwt_identity
    elif "anonId" in request.json:
        is_owner = url_obj["user_id"] == request.json["anonId"]

    if not is_owner and url_obj.get("user_id"):
        return jsonify({"Status": 403, "Message": "Access denied"}), 403

    return jsonify({
        "Status": 200,
        "url": {
            "id": str(url_obj["_id"]),
            "longUrl": url_obj["longUrl"],
            "slug": url_obj["slug"],
            "shortUrl": f"{request.host_url}{url_obj['slug']}",
            "clicks": url_obj.get("clicks", 0),
            "created_at": url_obj.get("created_at"),
            "is_active": url_obj.get("is_active", True),
            "expires_at": url_obj.get("expires_at"),
            "is_owner": is_owner
        }
    })

@app.route("/url/<url_id>/edit", methods=["PUT"])
@jwt_required()
def edit_url(url_id):
    data = request.json
    jwt_identity = get_jwt_identity()
    
    try:
        url_obj = url_collection.find_one({"_id": ObjectId(url_id)})
    except:
        return jsonify({"Status": 400, "Message": "Invalid URL ID"}), 400
    
    if not url_obj:
        return jsonify({"Status": 404, "Message": "URL not found"}), 404

    # Strict string cast to ensure type matching against JWT
    if str(url_obj.get("user_id", "")) != jwt_identity:
        return jsonify({"Status": 403, "Message": "Not authorized"}), 403

    update_data = {}
    
    if data.get("longUrl"):
        update_data["longUrl"] = make_proper_url(data["longUrl"])
        
    # NEW: Allow updating the slug while avoiding collisions
    if data.get("slug") and data["slug"] != url_obj["slug"]:
        if url_collection.find_one({"slug": data["slug"], "_id": {"$ne": ObjectId(url_id)}}):
            return jsonify({"Status": 409, "Message": "This slug is already taken"}), 409
        update_data["slug"] = data["slug"]
    
    if "is_active" in data:
        update_data["is_active"] = data["is_active"]

    if update_data:
        url_collection.update_one(
            {"_id": ObjectId(url_id)},
            {"$set": update_data}
        )

    updated = url_collection.find_one({"_id": ObjectId(url_id)})
    return jsonify({
        "Status": 200,
        "Message": "URL updated successfully",
        "url": {
            "id": str(updated["_id"]),
            "longUrl": updated["longUrl"],
            "slug": updated["slug"],
            "is_active": updated.get("is_active", True)
        }
    })

@app.route("/url/<url_id>/delete", methods=["DELETE"])
@jwt_required()
def delete_url(url_id):
    jwt_identity = get_jwt_identity()
    
    try:
        url_obj = url_collection.find_one({"_id": ObjectId(url_id)})
    except:
        return jsonify({"Status": 400, "Message": "Invalid URL ID"}), 400
    
    if not url_obj:
        return jsonify({"Status": 404, "Message": "URL not found"}), 404

    if str(url_obj["user_id"]) != jwt_identity:
        return jsonify({"Status": 403, "Message": "Not authorized"}), 403

    url_collection.delete_one({"_id": ObjectId(url_id)})
    analytics_collection.delete_many({"url_id": ObjectId(url_id)})
    
    # Update user URL count
    user_collection.update_one(
        {"_id": ObjectId(jwt_identity)},
        {"$inc": {"total_urls": -1}}
    )

    return jsonify({
        "Status": 200,
        "Message": "URL deleted successfully"
    })

@app.route("/<slug>", methods=['GET'])
def redirect_to_url(slug):
    url_doc = url_collection.find_one({"slug": slug})
    
    if not url_doc:
        return jsonify({
            "Status": 404,
            "Message": "Short URL not found"
        }), 404
    
    if not url_doc.get("is_active", True):
        return jsonify({
            "Status": 403,
            "Message": "This link has been deactivated"
        }), 403
    
    record_click(url_doc["_id"], request)
    
    url_collection.update_one(
        {"_id": url_doc["_id"]},
        {"$inc": {"clicks": 1}}
    )
    
    long_url = url_doc["longUrl"]
    return redirect(long_url, code=302)

@app.route("/user", methods=['GET', 'POST'])
@jwt_required()
def profile():
    jwt_identity = get_jwt_identity()
    user = user_collection.find_one(
        {"_id": ObjectId(jwt_identity)}, 
        {"password": 0}
    )
    
    return jsonify({
        "Status": 200,
        "user": normalize_mongo_doc(user)
    })

@app.route("/analytics/dashboard", methods=["GET"])
@jwt_required()
def analytics_dashboard():
    jwt_identity = get_jwt_identity()
    user_id = ObjectId(jwt_identity)
    
    total_urls = url_collection.count_documents({"user_id": user_id})
    urls = list(url_collection.find({"user_id": user_id}))
    url_ids = [url["_id"] for url in urls]
    
    total_clicks = sum(url.get("clicks", 0) for url in urls)
    
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_clicks_count = analytics_collection.count_documents({
        "timestamp": {"$gte": seven_days_ago},
        "url_id": {"$in": url_ids}
    })
    
    timeline = []
    now = datetime.utcnow()
    for i in range(6, -1, -1):
        target_date = now - timedelta(days=i)
        start_of_day = target_date.replace(hour=0, minute=0, second=0, microsecond=0)
        end_of_day = start_of_day + timedelta(days=1)
        
        day_clicks = analytics_collection.count_documents({
            "url_id": {"$in": url_ids},
            "timestamp": {"$gte": start_of_day, "$lt": end_of_day}
        })
        timeline.append(day_clicks)
    
    top_urls = sorted(urls, key=lambda x: x.get("clicks", 0), reverse=True)[:5]
    
    return jsonify({
        "Status": 200,
        "analytics": {
            "total_urls": total_urls,
            "total_clicks": total_clicks,
            "clicks_last_7_days": recent_clicks_count,
            "clicks_timeline": timeline,
            "top_urls": [{
                "id": str(url["_id"]),
                "slug": url["slug"],
                "longUrl": url["longUrl"],
                "clicks": url.get("clicks", 0)
            } for url in top_urls]
        }
    })
@app.route("/url/<url_id>/analytics", methods=["GET"])
@jwt_required()
def url_analytics(url_id):
    jwt_identity = get_jwt_identity()
    
    try:
        url_obj = url_collection.find_one({"_id": ObjectId(url_id)})
    except:
        return jsonify({"Status": 400, "Message": "Invalid URL ID"}), 400
    
    if not url_obj:
        return jsonify({"Status": 404, "Message": "URL not found"}), 404

    if str(url_obj.get("user_id", "")) != jwt_identity:
        return jsonify({"Status": 403, "Message": "Not authorized"}), 403

    # Advanced MongoDB Pipeline for comprehensive stats
    pipeline = [
        {"$match": {"url_id": ObjectId(url_id)}},
        {"$facet": {
            # Meta stats: Uniques and Bots
            "meta": [
                {"$group": {
                    "_id": None,
                    "unique_visitors": {"$addToSet": "$visitor_id"},
                    "bot_count": {"$sum": {"$cond": ["$is_bot", 1, 0]}}
                }},
                {"$project": {
                    "unique_count": {"$size": "$unique_visitors"},
                    "bot_count": 1
                }}
            ],
            # Peak Traffic Hour
            "peak_hour": [
                {"$match": {"is_bot": False}}, # Ignore bots for peak hour
                {"$group": {"_id": "$hour_of_day", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}},
                {"$limit": 1}
            ],
            # Standard Metrics
            "timeline": [
                {"$group": {
                    "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$timestamp"}},
                    "count": {"$sum": 1}
                }},
                {"$sort": {"_id": 1}}
            ],
            "platforms": [
                {"$match": {"is_bot": False}},
                {"$group": {"_id": "$platform", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}}
            ],
            "browsers": [
                {"$match": {"is_bot": False}},
                {"$group": {"_id": "$browser", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}}
            ],
            "referrers": [
                {"$match": {"is_bot": False}},
                {"$group": {"_id": "$referrer", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}}
            ]
        }}
    ]
    
    results = list(analytics_collection.aggregate(pipeline))[0]
    
    # Safely extract meta data
    meta = results.get("meta", [{}])[0] if results.get("meta") else {}
    peak_hr = results.get("peak_hour", [{}])[0].get("_id") if results.get("peak_hour") else None
    
    # Format peak hour for frontend (e.g., "14" -> "2:00 PM")
    formatted_peak = "Not enough data"
    if peak_hr is not None:
        dt = datetime.strptime(str(peak_hr), "%H")
        formatted_peak = dt.strftime("%I:00 %p")

    return jsonify({
        "Status": 200,
        "analytics": {
            "total_clicks": url_obj.get("clicks", 0),
            "unique_visitors": meta.get("unique_count", 0),
            "bot_clicks": meta.get("bot_count", 0),
            "peak_time": formatted_peak,
            "insights": {
                "timeline": results.get("timeline", []),
                "platforms": results.get("platforms", []),
                "browsers": results.get("browsers", []),
                "referrers": results.get("referrers", [])
            },
            "url": {
                "id": str(url_obj["_id"]),
                "longUrl": url_obj["longUrl"],
                "slug": url_obj["slug"]
            }
        }
    })


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)