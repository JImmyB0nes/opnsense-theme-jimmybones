# JimmyBones package repository

This branch is generated automatically by the `Package repository` workflow. Do not edit it by hand.

Add the repository on OPNsense (as root):

```sh
fetch -qo - https://raw.githubusercontent.com/JImmyB0nes/opnsense-theme-jimmybones/packages/install.sh | sh
```

Then install **os-theme-jimmybones** under **System → Firmware → Plugins**. Updates arrive with the normal
firmware updates.

Sources and documentation: https://github.com/JImmyB0nes/opnsense-theme-jimmybones
