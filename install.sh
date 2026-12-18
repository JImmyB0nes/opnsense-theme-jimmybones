#!/bin/sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)

if [ ! -f /usr/plugins/Mk/plugins.mk ]; then
	echo ">>> Fetching the OPNsense plugin build system (/usr/plugins) ..."
	pkg info -e git || pkg install -y git
	opnsense-code plugins
fi

echo ">>> Copying theme sources to /usr/plugins/misc/theme-jimmybones ..."
rm -rf /usr/plugins/misc/theme-jimmybones
mkdir -p /usr/plugins/misc/theme-jimmybones
cp -R "$HERE/Makefile" "$HERE/pkg-descr" "$HERE/+POST_INSTALL.post" "$HERE/+POST_DEINSTALL.post" "$HERE/src" /usr/plugins/misc/theme-jimmybones/

echo ">>> Building and installing package os-theme-jimmybones ..."
cd /usr/plugins/misc/theme-jimmybones
make upgrade PLUGIN_DEVEL=

echo
echo "Done. Enable the theme under: System > Settings > General > Theme = JimmyBones"
