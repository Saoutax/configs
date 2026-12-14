#!/usr/bin/env bash
set -euo pipefail

# Verify that the release tag (vX.Y.Z) matches all published workspace package versions.
tag="${1:-${GITHUB_REF_NAME:-}}"

if [[ -z "$tag" ]]; then
    echo "Error: release tag is required (pass as argument or set GITHUB_REF_NAME)." >&2
    exit 1
fi

tag_version="${tag#v}"

for pkg in packages/config/package.json packages/cli/package.json; do
    pkg_version="$(node -p "require('./$pkg').version")"
    if [[ "$pkg_version" != "$tag_version" ]]; then
        echo "Error: tag version ($tag_version) does not match $pkg version ($pkg_version)." >&2
        exit 1
    fi
done

echo "Verified release tag $tag matches all package versions ($tag_version)."
