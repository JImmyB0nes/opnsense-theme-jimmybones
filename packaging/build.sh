#!/bin/sh

# Build the os-theme-jimmybones package with the official OPNsense plugin
# framework. Runs on OPNsense or plain FreeBSD (needs git, make and pkg).
#
#   sh packaging/build.sh <output dir>

set -eu

ROOT=$(cd "$(dirname "$0")/.." && pwd)
OUT=${1:?usage: build.sh <output dir>}
WORK=${WORK:-/tmp/jimmybones-plugins}
UPSTREAM=${UPSTREAM:-https://github.com/opnsense/plugins.git}

if [ ! -f "${WORK}/Mk/plugins.mk" ]; then
	BRANCH=${BRANCH:-$(git ls-remote --heads "${UPSTREAM}" 'stable/*' |
		sed 's#.*refs/heads/##' | sort -t/ -k2 -V | tail -n 1)}
	[ -n "${BRANCH}" ] || BRANCH=master
	echo ">>> Fetching the OPNsense plugin framework (${BRANCH})"
	rm -rf "${WORK}"
	git clone -q --depth 1 --branch "${BRANCH}" "${UPSTREAM}" "${WORK}"
fi

DIR="${WORK}/misc/theme-jimmybones"
rm -rf "${DIR}"
mkdir -p "${DIR}"
cp -R "${ROOT}/Makefile" "${ROOT}/pkg-descr" "${ROOT}/src" "${DIR}/"
for SCRIPT in "${ROOT}"/+*; do
	if [ -f "${SCRIPT}" ]; then
		cp "${SCRIPT}" "${DIR}/"
	fi
done

echo ">>> Building the package"
if [ -x /usr/local/bin/php ]; then
	(cd "${DIR}" && make package PLUGIN_DEVEL= > /dev/null)
else
	(cd "${DIR}" && make package PLUGIN_DEVEL= PLUGIN_PHP=none PLUGIN_PYTHON=none > /dev/null)
fi

mkdir -p "${OUT}"
cp "${DIR}"/work/pkg/*.pkg "${OUT}/"
ls -l "${OUT}"
