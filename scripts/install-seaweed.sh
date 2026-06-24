#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
SEAWEED_DIR="$ROOT/.seaweed"
BIN_DIR="$SEAWEED_DIR/bin"
DATA_DIR="$SEAWEED_DIR/data"
GO_ROOT="$ROOT/.go"
GO_BIN="$GO_ROOT/bin/go"
GO_VERSION="1.26.4"

mkdir -p "$BIN_DIR" "$DATA_DIR" "$GO_ROOT"

os="$(uname -s)"
arch="$(uname -m)"
case "$os:$arch" in
  Linux:x86_64) asset="linux_amd64.tar.gz"; archive_type="tar.gz";;
  Linux:arm64|Linux:aarch64) asset="linux_arm64.tar.gz"; archive_type="tar.gz";;
  Darwin:x86_64) asset="darwin_amd64.tar.gz"; archive_type="tar.gz";;
  Darwin:arm64) asset="darwin_arm64.tar.gz"; archive_type="tar.gz";;
  MINGW*:*|MSYS*:*|CYGWIN*:*|Windows_NT:x86_64) asset="windows_amd64.zip"; archive_type="zip";;
  MINGW*:*|MSYS*:*|CYGWIN*:*|Windows_NT:arm64) asset="windows_arm64.zip"; archive_type="zip";;
  *) echo "Unsupported platform: $os/$arch" >&2; exit 1;;
 esac

if [[ "$asset" == windows_* ]]; then
  exeName="weed.exe"
else
  exeName="weed"
fi

case "$os:$arch" in
  Linux:x86_64) go_asset="go${GO_VERSION}.linux-amd64.tar.gz";;
  Linux:arm64|Linux:aarch64) go_asset="go${GO_VERSION}.linux-arm64.tar.gz";;
  Darwin:x86_64) go_asset="go${GO_VERSION}.darwin-amd64.tar.gz";;
  Darwin:arm64) go_asset="go${GO_VERSION}.darwin-arm64.tar.gz";;
  MINGW*:*|MSYS*:*|CYGWIN*:*|Windows_NT:x86_64) go_asset="go${GO_VERSION}.windows-amd64.zip";;
  MINGW*:*|MSYS*:*|CYGWIN*:*|Windows_NT:arm64) go_asset="go${GO_VERSION}.windows-arm64.zip";;
  *) echo "Unsupported Go platform: $os/$arch" >&2; exit 1;;
 esac

seaweed_repo="https://github.com/seaweedfs/seaweedfs.git"
url="https://github.com/seaweedfs/seaweedfs/releases/latest/download/$asset"
tmp="$(mktemp -d)"
cleanup() { rm -rf "$tmp"; }
trap cleanup EXIT

fetch() {
  local output="$1"
  local uri="$2"
  if command -v curl >/dev/null 2>&1; then
    curl -fL "$uri" -o "$output"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$output" "$uri"
  else
    return 1
  fi
}

extract_archive() {
  local archive="$1"
  local type="$2"
  case "$type" in
    tar.gz)
      tar -xzf "$archive" -C "$tmp"
      ;;
    zip)
      if command -v unzip >/dev/null 2>&1; then
        unzip -q "$archive" -d "$tmp"
      elif command -v tar >/dev/null 2>&1; then
        tar -xf "$archive" -C "$tmp"
      else
        echo "Please install unzip or tar to extract ZIP archives." >&2
        exit 1
      fi
      ;;
    *)
      echo "Unsupported archive type: $type" >&2
      exit 1
      ;;
  esac
}

install_go() {
  if command -v go >/dev/null 2>&1; then
    return
  fi
  if [ -x "$GO_BIN" ]; then
    return
  fi

  echo "Go not found, installing Go $GO_VERSION locally..."
  local go_url="https://go.dev/dl/${go_asset}"
  local go_archive="$tmp/${go_asset}"
  fetch "$go_archive" "$go_url"

  case "$go_archive" in
    *.zip)
      if command -v unzip >/dev/null 2>&1; then
        unzip -q "$go_archive" -d "$tmp"
      elif command -v tar >/dev/null 2>&1; then
        tar -xf "$go_archive" -C "$tmp"
      else
        echo "Please install unzip or tar to extract Go." >&2
        exit 1
      fi
      ;;
    *.tar.gz)
      tar -xzf "$go_archive" -C "$tmp"
      ;;
    *)
      echo "Unsupported Go archive type: $go_archive" >&2
      exit 1
      ;;
  esac

  if [ ! -d "$tmp/go" ]; then
    echo "Go archive did not extract correctly." >&2
    exit 1
  fi

  rm -rf "$GO_ROOT"
  mv "$tmp/go" "$GO_ROOT"
  chmod -R a+rX "$GO_ROOT"
}

build_seaweed() {
  install_go
  local go_executable
  if command -v go >/dev/null 2>&1; then
    go_executable="$(command -v go)"
  elif [ -x "$GO_BIN" ]; then
    go_executable="$GO_BIN"
  else
    echo "Go is not available to build SeaweedFS." >&2
    exit 1
  fi

  echo "Building SeaweedFS from source with Go..."
  local repo_dir="$tmp/seaweedfs"
  if command -v git >/dev/null 2>&1; then
    git clone --depth 1 "$seaweed_repo" "$repo_dir"
  else
    echo "Git is required to build SeaweedFS from source." >&2
    exit 1
  fi

  export GOBIN="$BIN_DIR"
  export PATH="$GO_ROOT/bin:$PATH"
  cd "$repo_dir"
  "$go_executable" build -o "$BIN_DIR/${exeName}" ./weed
  chmod +x "$BIN_DIR/${exeName}"
}

install_binary() {
  local archive="$tmp/seaweed-download"
  echo "Downloading SeaweedFS from $url"
  if ! fetch "$archive" "$url"; then
    echo "Failed to download SeaweedFS release asset; falling back to Go build." >&2
    build_seaweed
    return
  fi

  extract_archive "$archive" "$archive_type"

  if [ -f "$tmp/weed" ]; then
    mv "$tmp/weed" "$BIN_DIR/weed"
    chmod +x "$BIN_DIR/weed"
  elif [ -f "$tmp/weed.exe" ]; then
    mv "$tmp/weed.exe" "$BIN_DIR/weed.exe"
    chmod +x "$BIN_DIR/weed.exe"
  else
    echo "Downloaded archive did not contain the weed binary; falling back to Go build." >&2
    build_seaweed
    return
  fi

  echo "Installed SeaweedFS binary to $BIN_DIR/$exeName"
  echo "Run: $ROOT/scripts/run-seaweed.sh"
}

install_binary
