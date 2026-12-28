import type { Guide } from "../types";
const guide: Guide = {
  id: "error-establishing-database-connection",
  topic: "errors",
  title: "Error establishing a database connection: how to fix it",
  seoTitle: "Error Establishing a Database Connection: How to Fix",
  description: "WordPress can't reach its database. Check four lines in wp-config.php, then the database server, then repair. Your posts are almost always safe.",
  question: "How do I fix error establishing a database connection in WordPress?",
  answer: "**WordPress can't log in to its database, so it can't show any page.** Open `wp-config.php` and check the database name, user, password and host against your hosting panel. If you moved the site or changed a password recently, that's the reason. If those four are correct, the database server is down or full, and your host has to look. Your posts are normally safe.",
  tags: "error establishing a database connection wordpress database error db connection xampp localhost wp-config DB_HOST mysql down",
  updated: "2026-12-24",
  sections: [
    { h: "First find out which of the two it is", body: [
      "Open `yoursite.com/wp-admin`. Look what it says there.",
      { list: [
        "**Same message on both pages:** login details are wrong, or the database server is off.",
        "**wp-admin says a table is unavailable or needs repair:** the database is reachable but damaged. Jump to the repair part.",
        "**It comes and goes:** details are right. The database is running out of connections or memory at busy times.",
      ] },
      "That last one is important. If the site worked ten minutes ago and nobody touched it, don't start editing files.",
    ] },
    { h: "Check the four lines in wp-config.php", body: [
      "The file is in your site's main folder. These are the lines:",
      { code: "define( 'DB_NAME', 'account_wp123' );\ndefine( 'DB_USER', 'account_user' );\ndefine( 'DB_PASSWORD', 'your-password' );\ndefine( 'DB_HOST', 'localhost' );", label: "wp-config.php" },
      { steps: [
        "Open Databases in your hosting panel. Compare the name and user, letter by letter. Shared hosts add a prefix like `account_`, and people forget it.",
        "Not sure about the password? Set a new one for that database user and paste the same in the file.",
        "Check that the user is attached to that database with all privileges. In cPanel it's a separate step, easy to miss.",
        "`DB_HOST` is mostly `localhost`, but not at every host. Some give a different server name. Copy theirs.",
      ] },
      { warn: "Download a copy of wp-config.php before you edit it. One missing quote mark turns this error into a white page or a [500 internal server error](/guides/500-internal-server-error)." },
      "After you moved hosts this is the cause nearly every time, because old details came along with the files. The [moving guide](/guides/move-website-no-downtime) has the full order of steps.",
    ] },
    { h: "Prove whether the details work", body: [
      "If you have SSH, this one line ends the argument:",
      { code: "mysql -h localhost -u account_user -p account_wp123", label: "Terminal" },
      { table: { head: ["It answers", "So"], rows: [
        ["You get a `mysql>` prompt", "Details are right. Compare with wp-config.php again, there's a typo there"],
        ["`Access denied for user`", "Wrong user or password, or user not attached"],
        ["`Unknown database`", "The name is wrong, or the database is gone"],
        ["`Can't connect to local MySQL server`", "The database service isn't running"],
        ["`Too many connections`", "Server is overloaded, not misconfigured"],
      ] } },
    ] },
    { h: "Repair damaged tables", body: [
      "Take a backup from phpMyAdmin (Export) first. Then add this line in `wp-config.php`:",
      { code: "define( 'WP_ALLOW_REPAIR', true );", label: "wp-config.php" },
      "Now visit `yoursite.com/wp-admin/maint/repair.php` and press repair.",
      { warn: "Delete that line straight after. While it's there, anyone can open the repair page without login. WordPress says so in its own docs." },
    ] },
    { h: "Database server is down on your own VPS", body: [
      { code: "sudo systemctl status mysql\nsudo systemctl restart mysql\ndf -h\nfree -h", label: "Terminal" },
      "Look at `df -h` with care. A disk at 100% stops MySQL, and restarting will not help until you clear space. Low memory is the other one: Linux kills the biggest process, and that's usually MySQL. A small server with 1 GB running WordPress, MySQL and mail together will do this again and again. See [how much server you need](/guides/choose-a-vps).",
    ] },
    { h: "On shared hosting, know the limit", body: [
      "Every shared plan caps database connections. Hostinger, as example, lists 25 connections per user on its Single plan and 50 on Premium, with a database size cap of 3 GB (as of December 2026). A bot attack on `wp-login.php` can eat those quickly. Add page caching, and block the bots. If it's still happening with normal traffic, you have outgrown the plan.",
    ] },
    { h: "On XAMPP or localhost", body: [
      "Start MySQL in the XAMPP control panel, it's often simply off. Default user is `root` with an empty password, host `localhost`. If MySQL was moved to port 3307, write `localhost:3307` as the host.",
    ] },
  ],
  faq: [
    ["Did I lose my posts?", "Most likely not. This error means the door is locked, not that the room is empty. Open phpMyAdmin and look in `wp_posts` to be sure."],
    ["Should I reinstall WordPress?", "No. Reinstalling doesn't correct wrong login details, and a fresh install in same database can make a mess."],
    ["Why does it happen only at certain hours?", "Traffic or a scheduled job, like a backup running at night. Check resource usage in the panel for those hours."],
  ],
  tools: ["error-explainer", "website-down", "status-code", "password-generator"],
  related: ["500-internal-server-error", "move-website-no-downtime", "502-bad-gateway", "slow-website"],
  hosts: ["hostinger"],
  sources: [
    { label: "WordPress: common errors", url: "https://wordpress.org/documentation/article/common-wordpress-errors/" },
    { label: "WordPress: wp-config and automatic repair", url: "https://developer.wordpress.org/advanced-administration/wordpress/wp-config/" },
    { label: "Hostinger: plan parameters and limits", url: "https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/" },
  ],
};
export default guide;
