#!/usr/bin/env bash
set -euo pipefail

# Verify that the release tag (<package-name>@X.Y.Z) matches the target workspace package version.
tag="${1:-${GITHUB_REF_NAME:-}}"

if [[ -z "$tag" ]]; then
    echo "Error: release tag is required (pass as argument or set GITHUB_REF_NAME)." >&2
    exit 1
fi

pkg_name="${tag%@*}"
tag_version="${tag##*@}"

if [[ -z "$pkg_name" || -z "$tag_version" || "$pkg_name" == "$tag" ]]; then
    echo "Error: invalid release tag '$tag'. Expected '<package-name>@<version>'." >&2
    exit 1
fi

case "$pkg_name" in
    @saoutax/config)
        pkg_dir="packages/config"
        ;;
    @saoutax/config-cli)
        pkg_dir="packages/cli"
        ;;
    *)
        echo "Error: unsupported package '$pkg_name' in release tag '$tag'." >&2
        exit 1
        ;;
esac

pkg_json="$pkg_dir/package.json"
actual_name="$(node -p "require('./$pkg_json').name")"
actual_version="$(node -p "require('./$pkg_json').version")"

if [[ "$actual_name" != "$pkg_name" ]]; then
    echo "Error: $pkg_json name ($actual_name) does not match tag package ($pkg_name)." >&2
    exit 1
fi

if [[ "$actual_version" != "$tag_version" ]]; then
    echo "Error: tag version ($tag_version) does not match $pkg_json version ($actual_version)." >&2
    exit 1
fi

if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
    {
        echo "package_name=$pkg_name"
        echo "package_dir=$pkg_dir"
        echo "version=$tag_version"
    } >>"$GITHUB_OUTPUT"
fi

echo "Verified release tag $tag matches $pkg_json ($actual_name@$actual_version)."
