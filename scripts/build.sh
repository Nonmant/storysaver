#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
build_root=${STORYSAVER_BUILD_DIR:-"$project_root/../builds"}

usage() {
  echo "Usage: $0 firefox|chrome|all" >&2
  exit 2
}

for command_name in git jq tar zip; do
  command -v "$command_name" >/dev/null 2>&1 || {
    echo "Required command not found: $command_name" >&2
    exit 1
  }
done

test "$#" -eq 1 || usage
case "$1" in
  firefox|chrome) browsers=$1 ;;
  all) browsers="firefox chrome" ;;
  *) usage ;;
esac

version=$(jq -er '.version' "$project_root/manifests/base.json")
temporary_root=$(mktemp -d)
trap 'rm -rf -- "$temporary_root"' EXIT HUP INT TERM
mkdir -p "$build_root"

for browser in $browsers; do
  staging_dir="$temporary_root/$browser"
  source_archive="$temporary_root/source-$browser.tar"
  unpacked_dir="$build_root/$browser"
  artifact="$build_root/storysaver-$browser-$version.zip"

  mkdir -p "$staging_dir"
  git -C "$project_root" archive --format=tar --output="$source_archive" HEAD
  tar -xf "$source_archive" -C "$staging_dir"

  rm -f -- "$staging_dir/manifest.json"
  rm -rf -- "$staging_dir/manifests" "$staging_dir/scripts"
  jq -s '.[0] * .[1]' \
    "$project_root/manifests/base.json" \
    "$project_root/manifests/$browser.json" \
    > "$staging_dir/manifest.json"

  rm -rf -- "$unpacked_dir"
  mkdir -p "$unpacked_dir"
  cp -a "$staging_dir/." "$unpacked_dir/"

  rm -f -- "$artifact"
  (cd "$staging_dir" && zip -qr "$artifact" .)
  echo "Built $browser: $artifact"
done
