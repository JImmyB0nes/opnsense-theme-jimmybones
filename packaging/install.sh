#!/bin/sh

# Add the signed JimmyBones package repository to OPNsense.
#
#   fetch -qo - https://raw.githubusercontent.com/JImmyB0nes/opnsense-theme-jimmybones/packages/install.sh | sh

set -eu

BASE_URL='https://raw.githubusercontent.com/JImmyB0nes/opnsense-theme-jimmybones/packages'
KEY_DIR='/usr/local/etc/pkg/keys'
KEY_PATH="${KEY_DIR}/jimmybones-repository.pub"
REPO_DIR='/usr/local/etc/pkg/repos'
REPO_PATH="${REPO_DIR}/jimmybones.conf"

if [ "$(id -u)" -ne 0 ]; then
	echo 'Run this installer as root.' >&2
	exit 1
fi
if [ ! -x /usr/local/sbin/opnsense-version ]; then
	echo 'This installer is meant for OPNsense.' >&2
	exit 1
fi

TEMP_DIR=$(mktemp -d /tmp/jimmybones-repository.XXXXXX)
trap 'rm -rf "${TEMP_DIR}"' EXIT HUP INT TERM

fetch -qo "${TEMP_DIR}/jimmybones.conf" "${BASE_URL}/jimmybones.conf"
if ! grep -q 'JimmyBones' "${TEMP_DIR}/jimmybones.conf"; then
	echo 'Download failed: the repository configuration is not valid.' >&2
	exit 1
fi

install -d -m 0755 "${KEY_DIR}" "${REPO_DIR}"
if grep -q 'signature_type: "pubkey"' "${TEMP_DIR}/jimmybones.conf"; then
	fetch -qo "${TEMP_DIR}/jimmybones-repository.pub" "${BASE_URL}/jimmybones-repository.pub"
	if ! grep -q 'BEGIN PUBLIC KEY' "${TEMP_DIR}/jimmybones-repository.pub"; then
		echo 'Download failed: the signing key is not valid.' >&2
		exit 1
	fi
	install -m 0644 "${TEMP_DIR}/jimmybones-repository.pub" "${KEY_PATH}"
else
	rm -f "${KEY_PATH}"
fi
install -m 0644 "${TEMP_DIR}/jimmybones.conf" "${REPO_PATH}"

pkg update -f

echo
echo 'JimmyBones repository added.'
echo 'Install os-theme-jimmybones under System > Firmware > Plugins,'
echo 'or run: pkg install os-theme-jimmybones'
