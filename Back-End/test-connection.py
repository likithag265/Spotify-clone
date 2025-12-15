import urllib.request
import urllib.error
import json

try:
    response = urllib.request.urlopen('http://localhost:5000/api/songs')
    data = json.loads(response.read())
    print("Success! Received data:")
    print(json.dumps(data, indent=2))
except urllib.error.URLError as e:
    print(f"Failed to connect to backend: {e}")
except Exception as e:
    print(f"Unexpected error: {e}")