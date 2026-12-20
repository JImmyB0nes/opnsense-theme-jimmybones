#!/bin/sh

# Create the signed package repository from built packages and check that
# pkg accepts it. Runs on OPNsense or plain FreeBSD.
#
#   sh packaging/sign.sh <repo dir> <package dir> [<private key> <public key>]
#
# Without a key the repository is created unsigned.

set -eu

REPO=${1:?usage: sign.sh <repo dir> <package dir> [<private key> <public key>]}
PKGS=${2:?missing package dir}
KEY=${3:-}
PUB=${4:-}
if [ -n "${KEY}" ] && [ -z "${PUB}" ]; then
	echo 'A public key is needed with the private key.' >&2
	exit 1
fi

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

if [ -n "${KEY}" ]; then
	echo ">>> Creating the signed repository catalog"
	pkg repo -q "${REPO}" "rsa:${KEY}"
else
	echo ">>> Creating the unsigned repository catalog"
	pkg repo -q "${REPO}"
fi
for ARCHIVE in packagesite data; do
	if [ -f "${REPO}/${ARCHIVE}.pkg" ]; then
		cp "${REPO}/${ARCHIVE}.pkg" "${REPO}/${ARCHIVE}.tzst"
	fi
done

echo ">>> Checking the repository with pkg"
TEST=$(mktemp -d /tmp/jimmybones-repotest.XXXXXX)
trap 'rm -rf "${TEST}"' EXIT
mkdir -p "${TEST}/repos" "${TEST}/db" "${TEST}/cache" "${TEST}/root"
REPO_ABS=$(cd "${REPO}" && pwd)
if [ -n "${KEY}" ]; then
	PUB_ABS=$(cd "$(dirname "${PUB}")" && pwd)/$(basename "${PUB}")
	SIGNATURE="signature_type: \"pubkey\", pubkey: \"${PUB_ABS}\","
else
	SIGNATURE='signature_type: "none",'
fi
cat > "${TEST}/repos/test.conf" <<EOF
FreeBSD: { enabled: no }
FreeBSD-kmods: { enabled: no }
JimmyBones: {
  url: "file://${REPO_ABS}",
  ${SIGNATURE}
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
