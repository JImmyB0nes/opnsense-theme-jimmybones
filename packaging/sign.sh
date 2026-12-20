#!/bin/sh

# Create the signed package repository from built packages and check that
# pkg accepts it. Runs on OPNsense or plain FreeBSD.
#
#   sh packaging/sign.sh <repo dir> <package dir> <private key> <public key>

set -eu

REPO=${1:?usage: sign.sh <repo dir> <package dir> <private key> <public key>}
PKGS=${2:?missing package dir}
KEY=${3:?missing private key}
PUB=${4:?missing public key}

rm -rf "${REPO}"
mkdir -p "${REPO}"
cp "${PKGS}"/*.pkg "${REPO}/"

for PACKAGE in "${REPO}"/*.pkg; do
	echo ">>> $(pkg query -F "${PACKAGE}" '%n %v, origin %o, abi %q')"
	MANIFEST=$(pkg info -R -F "${PACKAGE}")
	for NEED in 'jimmybones.php apply' 'run_migrations.php' 'jimmybones-status.json'; do
		if ! printf '%s\n' "${MANIFEST}" | grep -q "${NEED}"; then
			echo "Package scripts are missing: ${NEED}" >&2
			exit 1
		fi
	done
	echo ">>> $(printf '%s\n' "${MANIFEST}" | grep -c '/usr/local/') files, package scripts OK"
done

echo ">>> Signing the repository catalog"
pkg repo -q "${REPO}" "rsa:${KEY}"
for ARCHIVE in packagesite data; do
	if [ -f "${REPO}/${ARCHIVE}.pkg" ]; then
		cp "${REPO}/${ARCHIVE}.pkg" "${REPO}/${ARCHIVE}.tzst"
	fi
done

echo ">>> Checking the signed repository with pkg"
TEST=$(mktemp -d /tmp/jimmybones-repotest.XXXXXX)
trap 'rm -rf "${TEST}"' EXIT
mkdir -p "${TEST}/repos" "${TEST}/db" "${TEST}/cache" "${TEST}/root"
REPO_ABS=$(cd "${REPO}" && pwd)
PUB_ABS=$(cd "$(dirname "${PUB}")" && pwd)/$(basename "${PUB}")
cat > "${TEST}/repos/test.conf" <<EOF
FreeBSD: { enabled: no }
FreeBSD-kmods: { enabled: no }
JimmyBones: {
  url: "file://${REPO_ABS}",
  signature_type: "pubkey",
  pubkey: "${PUB_ABS}",
  enabled: yes
}
EOF
P="pkg -o REPOS_DIR=${TEST}/repos -o PKG_DBDIR=${TEST}/db -o PKG_CACHEDIR=${TEST}/cache"
${P} update -f -r JimmyBones
${P} rquery -r JimmyBones '%n %v %q' os-theme-jimmybones
${P} -r "${TEST}/root" install -y -I -r JimmyBones os-theme-jimmybones > /dev/null
test -f "${TEST}/root/usr/local/www/jimmybones-status.php"
test -f "${TEST}/root/usr/local/opnsense/www/themes/JimmyBones/build/js/theme.js"
test -f "${TEST}/root/usr/local/opnsense/version/theme-jimmybones"
echo ">>> Repository OK"
ls -l "${REPO}"
