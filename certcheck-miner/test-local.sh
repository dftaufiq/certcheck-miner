#!/usr/bin/env bash
# Local test for CertCheck against the SSL_VERIFICATION_CERT checker's
# known question keys. Expected: google.com true, github.com true,
# expired.badssl.com false, self-signed.badssl.com false.
set -u
BASE="${1:-http://localhost:8787}"

for host in google.com github.com expired.badssl.com self-signed.badssl.com; do
  echo "--- $host"
  curl -s "$BASE/ssl-check?host=$host"
  echo
done

echo "--- invalid host (expect 400 + certificate_valid false)"
curl -s -w " [http %{http_code}]\n" "$BASE/ssl-check?host=not%20a%20host"
