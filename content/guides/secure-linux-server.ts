import type { Guide } from "../types";
const guide: Guide = {
  id: "secure-linux-server",
  topic: "vps",
  title: "How to secure a VPS: the first hour on Ubuntu",
  seoTitle: "How to Secure a VPS: First Hour Checklist for Ubuntu",
  description: "Lock down a new Ubuntu VPS in an hour: SSH keys, no password login, firewall, automatic updates and backups, in an order that won't lock you out.",
  question: "How do I secure a new VPS?",
  answer: "**Update it, make a normal user, log in with an SSH key, turn off password login, open only the ports you need, and switch on automatic security updates.** That stops nearly all of the random attacks. Keep your first terminal open while you change SSH, and test login in a second one. That habit saves you from locking yourself out.",
  tags: "how to secure vps secure linux server ubuntu server hardening ssh key ufw firewall fail2ban disable root login ssh connection refused port 22",
  updated: "2026-12-24",
  sections: [
    { h: "Steps 1 and 2: update, and make your own user", body: [
      { code: "apt update && apt upgrade -y\nadduser deploy\nusermod -aG sudo deploy", label: "On the server, as root" },
      "Root can delete everything by one typing mistake. With `sudo` you at least think for a second.",
    ] },
    { h: "Step 3: SSH key in place of password", body: [
      "On your **own** computer, not on the server:",
      { code: "ssh-keygen -t ed25519\nssh-copy-id deploy@SERVER_IP", label: "Your computer (Mac, Linux, Git Bash)" },
      "Windows PowerShell has no `ssh-copy-id`. Open the `.pub` file, copy the line, and paste it on the server in `/home/deploy/.ssh/authorized_keys`.",
      "Now open a second terminal and try `ssh deploy@SERVER_IP`. It should come in without the account password. Don't go forward until it does.",
    ] },
    { h: "Step 4: close password login", body: [
      { warn: "Keep the first session open. If you did something wrong, that window is how you fix it. Also check that your provider has a web console, before you need it." },
      { code: "PasswordAuthentication no\nPermitRootLogin no", label: "/etc/ssh/sshd_config.d/00-secure.conf" },
      { code: "sudo sshd -t\nsudo systemctl restart ssh.service", label: "Terminal" },
      "No output from `sshd -t` means the file is fine. We use a separate file starting with 00 because the first value found wins, and some cloud images put `PasswordAuthentication yes` in another file there. Check the final result:",
      { code: "sudo sshd -T | grep -E 'passwordauthentication|permitrootlogin'", label: "Terminal" },
    ] },
    { h: "Step 5: firewall", body: [
      { code: "sudo ufw allow 22/tcp\nsudo ufw allow 80/tcp\nsudo ufw allow 443/tcp\nsudo ufw enable\nsudo ufw status", label: "Terminal" },
      { warn: "Allow 22 **before** enable. Other way round and you've locked the door with yourself outside." },
      "Databases should never be in this list. MySQL 3306, Postgres 5432, Redis 6379 must listen on 127.0.0.1 only. An open Redis gets hacked in hours, not weeks.",
      "Putting a [Next.js app](/guides/deploy-nextjs) here? Port 3000 stays closed too, nginx talks to it from inside. Docker people, careful: published ports go around ufw. Write `127.0.0.1:5432:5432`, not `5432:5432`.",
      { tool: "open-ports", why: "Look from outside. You want to see 22, 80, 443 and nothing else." },
    ] },
    { h: "Step 6: updates that happen without you", body: [
      "Ubuntu applies security updates automatically by the `unattended-upgrades` package, installed by default. Make sure it's there:",
      { code: "sudo apt install unattended-upgrades\nsystemctl status unattended-upgrades", label: "Terminal" },
      "It covers Ubuntu's own packages. Your app, Docker images and things from other repositories are still your job. Put one evening a month in the calendar. Not enjoying this? [Shared hosting](/guides/shared-vs-vps) does it for you.",
    ] },
    { h: "Step 7: backups, the boring one that matters", body: [
      "Provider's snapshot is good. But if the account itself is closed, snapshot goes too. Keep a second copy somewhere else, and once in three months really restore it. A backup you never tried is only a hope.",
    ] },
    { h: "Things people do that don't help much", body: [
      { list: [
        "**Changing the SSH port.** Less noise in logs. It's not security.",
        "**Fail2ban** with password login already off. Fine to have, but the main door is closed.",
        "**Antivirus** on a small web server. Updated software does more.",
        "**Closing ping.** Makes your own debugging harder, nothing else.",
      ] },
    ] },
    { h: "ssh: connection refused on port 22", body: [
      "Refused means the machine answered and nothing listens there. Service is stopped, or on a different port. **Timed out** means a firewall is dropping you. Log in by the provider's web console, then run `sudo systemctl status ssh` and `sudo ufw status`. Your office network may be blocking 22 also, try from mobile hotspot.",
    ] },
  ],
  faq: [
    ["Do I need all this for a test server?", "Keys and firewall, yes. A hacked test server sends spam in your name and the provider [suspends you](/guides/hosting-account-suspended)."],
    ["I lost my SSH key, what now?", "Use the web console in the provider's panel, log in there and add a new key. That's why you check for it on day one."],
    ["How do I know if I'm already hacked?", "High CPU with no visitors, unknown processes in `top`, unknown keys in `authorized_keys`. Don't clean it. Take the data, make a new server. Before buying it, check [how much VPS you need](/guides/choose-a-vps) and compare [VPS providers](/providers/vps)."],
  ],
  tools: ["open-ports", "port-check", "security-headers", "password-generator"],
  related: ["choose-a-vps", "vps-in-india", "deploy-nextjs", "shared-vs-vps"],
  sources: [
    { label: "Ubuntu: OpenSSH server", url: "https://ubuntu.com/server/docs/how-to/security/openssh-server/" },
    { label: "Ubuntu: firewall", url: "https://ubuntu.com/server/docs/how-to/security/firewalls/" },
    { label: "Ubuntu: automatic updates", url: "https://ubuntu.com/server/docs/how-to/software/automatic-updates/" },
  ],
};
export default guide;
