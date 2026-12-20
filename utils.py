
from urllib.parse import urlparse, urlunparse
from bson import ObjectId

def normalize_mongo_doc(data):
    """
    Recursively converts MongoDB ObjectIds to strings so the data 
    can be safely serialized into JSON by Flask's jsonify.
    """
    if isinstance(data, list):
        # If it's a list (like from a db.collection.find() cursor), normalize each item
        return [normalize_mongo_doc(item) for item in data]
        
    if isinstance(data, dict):
        # If it's a dictionary/document, loop through keys and values
        normalized = {}
        for key, value in data.items():
            if isinstance(value, ObjectId):
                normalized[key] = str(value)
            else:
                # Recursively check nested dicts or lists
                normalized[key] = normalize_mongo_doc(value)
        return normalized

    if isinstance(data, ObjectId):
        # Fallback if a standalone ObjectId is passed directly
        return str(data)
        
    return data


def make_proper_url(url_string):



    if not url_string:
        return ""
    
    # Strip accidental whitespace standard users might paste
    url_string = url_string.strip()
    
    # Check if it already starts with a scheme. If it doesn't, prepend 'https://'
    # This correctly handles cases like "google.com" or "www.google.com"
    if not url_string.startswith(('http://', 'https://')):
        url_string = 'https://' + url_string

    # Parse the URL to inspect its components
    parsed = urlparse(url_string)
    
    # Force 'http' to upgrade to 'https' if desired, otherwise leave this part out
    scheme = 'https' 
    
    # Ensure there is a trailing slash at the end of the domain if the path is empty
    path = parsed.path
    if not path:
        path = '/'
        
    # Reconstruct the URL cleanly
    proper_url = urlunparse((
        scheme,
        parsed.netloc,
        path,
        parsed.params,
        parsed.query,
        parsed.fragment
    ))
    
    return proper_url