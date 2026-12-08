import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Install } from "@/components/site/copy";
import { REPO } from "@/components/site/data";
import { Arrow, RailH, Title } from "@/components/site/kit";
import { Callout, Term } from "@/components/site/prose";
import { Site } from "@/components/site/shell";
import { Slab } from "@/components/site/slab";
import { Toc } from "@/components/site/toc";
import "@/components/site/pages.css";

export const metadata: Metadata = {
  title: "dokky docs: install, add drives and use them everywhere",
  description:
    "Install dokky, add your drives, mount them on every computer and keep them healthy. Everything from the first run to uninstalling.",
};

const SECTIONS: [string, string][] = [
  ["install", "Install"],
  ["sign-in", "First run"],
  ["add-drive", "Add a drive"],
  ["mount", "Mount and unmount"],
  ["devices", "Your devices"],
  ["security", "Security"],
  ["cache", "Cache and uploads"],
  ["health", "Health and fixes"],
  ["updates", "Updates"],
  ["commands", "Commands"],
  ["uninstall", "Uninstall"],
];

const NEEDS = [
  [
    "macOS",
    "macOS 13 or newer, nothing else. Drives mount through a local network share, with no kernel extension.",
  ],
  [
    "Windows",
    "WinFsp. dokky offers to install it the first time, and Windows asks for permission.",
  ],
  ["Linux", "FUSE 3, from your package manager."],
];

const FUSE = [
  ["Debian, Ubuntu", "sudo apt install fuse3"],
  ["Fedora", "sudo dnf install fuse3"],
  ["Arch", "sudo pacman -S fuse3"],
  ["openSUSE", "sudo zypper install fuse3"],
];

const TABS = [
  ["1", "Overview", "What is moving right now, and every drive at a glance."],
  ["2", "Drives", "Add, mount, unmount, edit and remove drives."],
  ["3", "Transfers", "Uploads and downloads, running and finished."],
  ["4", "Activity", "What changed, on which device and when."],
  ["5", "Health", "Checks for this computer and every drive, with repair."],
  ["6", "Settings", "Security, updates, your account and your devices."],
];

const COMMANDS = [
  ["dokky", "Open the app, where every change happens."],
  ["dokky status", "Show every drive and the background service."],
  [
    "dokky doctor",
    "Check this computer and show the exact fix for anything wrong.",
  ],
  [
    "dokky completion",
    "Print shell completion for bash, zsh, fish or PowerShell.",
  ],
];

export default function DocsPage() {
  return (
    <Site>
      <section className="hero" data-page>
        <div className="lp-frame">
          <div
            className="strip"
            data-anim
            style={{ "--d": "50ms" } as CSSProperties}
          >
            <span className="strip-label">Documentation</span>
          </div>
          <Title lines={["Add a drive once.", "Mount it everywhere."]} />
          <p
            className="hero-sub"
            data-anim
            style={{ "--d": "320ms" } as CSSProperties}
          >
            Install dokky, add your drives and let it keep them running. This
            page takes you from the first run to a second computer, and back out
            again if you ever leave.
          </p>
          <div
            className="hero-cta"
            data-anim
            style={{ "--d": "440ms" } as CSSProperties}
          >
            <Install />
            <a className="btn" data-kind="outline" href={REPO}>
              View on GitHub
              <Arrow />
            </a>
          </div>
        </div>
      </section>

      <div className="docs">
        <RailH />
        <div className="lp-frame docs-grid">
          <Toc items={SECTIONS} />
          <article className="doc">
            <section id="install">
              <h2>Install</h2>
              <p>
                dokky is one terminal app for macOS, Linux and Windows. It
                installs from npm, and the first time you run it, it downloads
                the build for your computer.
              </p>
              <Term lines={["$ npm i -g dokky"]} title="Install" />
              <h3>What each system needs</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">System</th>
                      <th scope="col">What it needs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {NEEDS.map(([system, needs]) => (
                      <tr key={system}>
                        <td>{system}</td>
                        <td>{needs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3>FUSE 3 on Linux</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Distribution</th>
                      <th scope="col">Command</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FUSE.map(([distro, command]) => (
                      <tr key={distro}>
                        <td>{distro}</td>
                        <td>
                          <code>{command}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="sign-in">
              <h2>First run</h2>
              <Term lines={["$ dokky"]} title="Open dokky" />
              <p>The first time, dokky asks how you want to use it.</p>
              <ul>
                <li>
                  <b>Sign in with browser.</b> Your drives sync to every
                  computer you sign in on.
                </li>
                <li>
                  <b>Use on this computer only.</b> Everything stays on this
                  computer. You can sign in later from Settings.
                </li>
              </ul>
              <p>
                Either way, dokky then asks you to create a master password and
                shows your recovery key. <a href="#security">Security</a>{" "}
                explains what each one does.
              </p>
              <Callout label="Keep your recovery key">
                <p>
                  It is shown once. If you forget the master password, it is the
                  only way back in. Nobody can reset either of them for you, and
                  that includes us.
                </p>
              </Callout>
              <h3>Finding your way around</h3>
              <p>
                Everything happens inside <code>dokky</code>. The app has six
                tabs, and the number keys jump between them.
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Key</th>
                      <th scope="col">Tab</th>
                      <th scope="col">What it is for</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TABS.map(([key, tab, what]) => (
                      <tr key={tab}>
                        <td>
                          <code>{key}</code>
                        </td>
                        <td>{tab}</td>
                        <td>{what}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="add-drive">
              <h2>Add a drive</h2>
              <p>
                Open Drives (press <code>2</code>) and press <code>a</code>.
              </p>
              <ol>
                <li>
                  <b>Service.</b> Pick where your files live: Google Drive,
                  OneDrive, Dropbox, S3, a NAS over SFTP or WebDAV, and 50+
                  more.
                </li>
                <li>
                  <b>Sign in.</b> Sign in to that account, in your browser or
                  with its details.
                </li>
                <li>
                  <b>Details.</b> Name the drive, choose which part of the
                  account it shows (leave it empty for everything), and whether
                  it mounts at login.
                </li>
                <li>
                  <b>Mount.</b> dokky mounts the drive right away.
                </li>
              </ol>
              <h3>Where drives appear</h3>
              <ul>
                <li>
                  <b>macOS and Linux:</b> <code>~/dokky/&lt;Name&gt;</code>
                </li>
                <li>
                  <b>Windows:</b> the next free drive letter.
                </li>
              </ul>
              <p>
                One account can have many drives, for example one for work and
                one for photos.
              </p>
            </section>

            <section id="mount">
              <h2>Mount and unmount</h2>
              <p>
                In Drives, select a drive and press <code>space</code> to mount
                or unmount it. Press <code>enter</code> for its details and
                settings, or <code>/</code> to find a drive by name.
              </p>
              <p>
                A drive never unmounts while it still has files uploading.
                Ejecting it in Finder or Explorer waits for them too.
              </p>
              <p>
                A drive set to mount at login comes back by itself after a
                restart. The background service does that, so the app does not
                need to be open.
              </p>
            </section>

            <section id="devices">
              <h2>Your devices</h2>
              <p>
                When you are signed in, every drive you add shows up on all your
                computers, ready to mount. Mounting is per computer, so each one
                only mounts what it needs.
              </p>
              <p>
                See your computers in Settings, Your devices. Select one to
                rename it or remove it. A removed computer leaves the list at
                once, finishes its uploads, then erases its dokky data the next
                time it is online.
              </p>
              <p>
                To remove the computer you are on, choose Remove this device in
                Settings. It signs out and erases its dokky data once its
                uploads finish.
              </p>
              <Callout label="Lost or stolen">
                <p>
                  Remove the computer from the{" "}
                  <Link href="/dashboard">dashboard</Link> and tick Lost or
                  stolen. It erases itself the moment it comes online, without
                  waiting for uploads.
                </p>
              </Callout>
            </section>

            <section id="security">
              <h2>Security</h2>
              <p>
                Your saved sign-ins are end-to-end encrypted. dokky seals them
                on your computer with XChaCha20-Poly1305 before they sync. The
                key that opens them is locked by your master password and,
                separately, by your recovery key. The server stores only the
                sealed copies and can't open them.
              </p>
              <ul>
                <li>
                  <b>Master password.</b> Created the first time you open dokky.
                  It is stretched with Argon2id on your computer and never sent
                  anywhere. Every computer on your account uses the same one.
                </li>
                <li>
                  <b>Recovery key.</b> Shown once, right after the master
                  password. Keep it in a password manager or on paper.
                </li>
                <li>
                  <b>Unlock.</b> Your drives open by themselves when your
                  computer starts and keep working whether the app is open,
                  closed or locked. Changes need the app unlocked with Touch ID,
                  Windows Hello, your system password or the master password.
                </li>
              </ul>
              <h3>How long an unlock lasts</h3>
              <p>
                One unlock lasts 4 hours. It ends sooner when your screen locks,
                the computer sleeps, you press <code>l</code>, the app sits idle
                for 4 minutes or the master password changes.
              </p>
              <p>
                So you don't forget the master password, dokky asks for it
                instead of Touch ID or Windows Hello when you haven't typed it
                for 7, 15 or 30 days (7 by default), at least every 90 days, and
                once after it changes. In Settings, Security you can choose that
                interval, change the master password and make a new recovery
                key.
              </p>
              <Callout label="What the server can see">
                <p>
                  The names of your accounts and drives, which kind of storage
                  each one is, folders, cache settings and your computers, so
                  the dashboard can show them. Never your sign-ins, passwords,
                  tokens or files.
                </p>
              </Callout>
              <p>
                <Link href="/security">The security page</Link> walks through
                the keys, the exact settings and what an attacker gets in each
                case.
              </p>
              <h3>Coming from an older dokky</h3>
              <p>
                The next time you open dokky, it asks you to create a master
                password, or to enter it if another of your computers already
                did. It then seals your saved sign-ins on your computer and
                replaces the server's old copies. Older versions stop syncing
                once your account has a master password, until they update.
              </p>
            </section>

            <section id="cache">
              <h2>Cache and uploads</h2>
              <p>
                dokky keeps recently used files in a local cache so they open
                instantly, and streams large files instead of downloading them
                first.
              </p>
              <p>
                Each drive has its own cache settings in its details:{" "}
                <b>Size limit</b> and <b>Keep files for</b>. They apply to this
                computer only.
              </p>
              <h3>Uploads</h3>
              <p>
                Files you save upload in the background. Watch them in Transfers
                (press <code>3</code>). Unmounting, removing a drive and signing
                a computer out all wait for uploads to finish first. An upload
                that fails tries again by itself, and one that keeps failing is
                shown so you can retry it.
              </p>
              <Callout label="When uploads are dropped">
                <p>
                  Erasing right away, which is what Lost or stolen and uninstall
                  do, drops what has not uploaded yet.
                </p>
              </Callout>
            </section>

            <section id="health">
              <h2>Health and fixes</h2>
              <p>
                Health (press <code>5</code>) checks dokky, its background
                service and every drive. Press <code>f</code> to fix everything
                it can.
              </p>
              <Term
                lines={[
                  "$ dokky doctor",
                  "ok    daemon installed: the background service is set up",
                  "ok    daemon running: version 0.1.24",
                  "ok    keychain: the device key that opens your vault at startup is in the keychain",
                  "ok    dokky.ritik.me: reachable",
                  "ok    disk space: 212 GiB free",
                ]}
                title="From the terminal"
              />
              <p>
                <code>dokky doctor</code> runs the same checks without opening
                the app. For anything that is wrong it shows the exact fix.
              </p>
            </section>

            <section id="updates">
              <h2>Updates</h2>
              <p>
                dokky updates itself in the background and switches over once
                nothing is uploading. Turn this off in Settings, Automatic
                updates.
              </p>
              <p>
                With them off, dokky says when a new version is out. Press{" "}
                <code>u</code> in the app to update right away.
              </p>
            </section>

            <section id="commands">
              <h2>Commands</h2>
              <p>
                Almost everything happens in the app. The commands below are for
                scripts and quick checks.
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Command</th>
                      <th scope="col">What it does</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMMANDS.map(([command, what]) => (
                      <tr key={command}>
                        <td>{command}</td>
                        <td>{what}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                Add <code>--help</code> to any command for its options.
              </p>
            </section>

            <section id="uninstall">
              <h2>Uninstall</h2>
              <p>
                In the app, open Settings and choose Uninstall dokky. It
                unmounts your drives, removes this computer from your account
                and cleans up after itself in about ten minutes.
              </p>
              <Term lines={["$ npm rm -g dokky"]} title="Or with npm" />
              <h3>If something looks wrong</h3>
              <p>
                Start with <code>dokky doctor</code>. Still stuck?{" "}
                <a href={`${REPO}/issues`}>Open an issue on GitHub</a>.
              </p>
            </section>
          </article>
        </div>
      </div>
      <Slab />
    </Site>
  );
}
