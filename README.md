# Scriber

Transcribe conversations, calls and microphone audio on your computer. Connect your AI agents through a local MCP server.

## Download the latest version

- [Windows x64 installer](https://github.com/vgrenfors/scriber-releases/releases/latest/download/Scriber.msi)
- [Mac with Apple Silicon](https://github.com/vgrenfors/scriber-releases/releases/latest/download/Scriber.dmg)

Open Scriber.dmg, drag Scriber to Applications, then eject the disk image and launch Scriber from Applications. The separate Scriber.pkg is for in-app updates.

These preview installers may trigger Windows or macOS security warnings. The Windows installer does not have a publisher signature and the Mac package is not notarized.

If you use Scriber 2.0.29 or earlier and automatic updates are unavailable, quit Scriber and install the new version over the old one. Keep your existing data folder.

## Verify a download

Each [release](https://github.com/vgrenfors/scriber-releases/releases/latest) includes an Ed25519-signed manifest for each file. Use `mac-arm64-dmg.txt` for the disk image, `mac-arm64.txt` for the update package and `windows-x64.txt` for the Windows installer. The third field is the SHA-256 digest of the corresponding file.

This repository distributes the desktop installers only.
