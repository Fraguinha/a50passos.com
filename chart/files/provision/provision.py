import datetime
import hashlib
import hmac
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree

ENDPOINT = os.environ["S3_ENDPOINT"]
REGION = os.environ["S3_REGION"]
ACCESS_KEY = os.environ["S3_ACCESS_KEY"]
SECRET_KEY = os.environ["S3_SECRET_KEY"]
BUCKET = os.environ["S3_BUCKET"]
EMPTY_PAYLOAD_HASH = hashlib.sha256(b"").hexdigest()


def hmac_sha256(key, message):
    return hmac.new(key, message.encode(), hashlib.sha256).digest()


def create_bucket_request():
    endpoint = urllib.parse.urlsplit(ENDPOINT)
    path = endpoint.path.rstrip("/") + "/" + urllib.parse.quote(BUCKET, safe="")
    now = datetime.datetime.now(datetime.UTC)
    timestamp = now.strftime("%Y%m%dT%H%M%SZ")
    date = now.strftime("%Y%m%d")
    headers = {"host": endpoint.netloc, "x-amz-content-sha256": EMPTY_PAYLOAD_HASH, "x-amz-date": timestamp}
    signed_headers = ";".join(headers)
    canonical_request = "\n".join(
        ["PUT", path, "", *(f"{name}:{value}" for name, value in headers.items()), "", signed_headers, EMPTY_PAYLOAD_HASH]
    )
    scope = f"{date}/{REGION}/s3/aws4_request"
    string_to_sign = "\n".join(["AWS4-HMAC-SHA256", timestamp, scope, hashlib.sha256(canonical_request.encode()).hexdigest()])
    signing_key = f"AWS4{SECRET_KEY}".encode()
    for part in (date, REGION, "s3", "aws4_request"):
        signing_key = hmac_sha256(signing_key, part)
    signature = hmac.new(signing_key, string_to_sign.encode(), hashlib.sha256).hexdigest()
    headers["authorization"] = (
        f"AWS4-HMAC-SHA256 Credential={ACCESS_KEY}/{scope}, SignedHeaders={signed_headers}, Signature={signature}"
    )
    url = urllib.parse.urlunsplit((endpoint.scheme, endpoint.netloc, path, "", ""))
    return urllib.request.Request(url, method="PUT", headers=headers)


def error_code(body):
    try:
        return xml.etree.ElementTree.fromstring(body).findtext("Code")
    except xml.etree.ElementTree.ParseError:
        return None


try:
    with urllib.request.urlopen(create_bucket_request(), timeout=10):
        print(f"Bucket {BUCKET} present")
except urllib.error.HTTPError as error:
    body = error.read()
    code = error_code(body)
    if code != "BucketAlreadyOwnedByYou":
        sys.exit(f"Creating bucket {BUCKET} failed with {error.code}: {code or 'unknown'}")
    print(f"Bucket {BUCKET} present")
