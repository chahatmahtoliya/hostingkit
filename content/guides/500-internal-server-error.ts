import type { Guide } from "../types";
const guide: Guide = {
  id: "500-internal-server-error",
  topic: "errors",
  title: "500 Internal Server Error: find the cause and fix it",
  seoTitle: "500 Internal Server Error: Causes and How to Fix It",
  description: "A 500 error means the site's own code or settings broke. Check .htaccess, then plugins, PHP and permissions, in the order that finds it fastest.",
  question: "How do I fix a 500 internal server error?",
  answer: "**A 500 Internal Server Error means the website's own code or settings broke, and the server can't say what.** As a visitor you can only wait. If it's your site, open the error log first. No log? Rename `.htaccess`, then switch off plugins, then check the PHP version. On WordPress one of those three is mostly the answer.",
  tags: "500 internal server error http 500 http error 500 wordpress 500 error htaccess nginx php fatal error internel server",
  updated: "2026-12-24",
  sections: [
    { h: "Why the message tells you nothing", body: [
      "It's on purpose. The real error can contain file paths and database names, and strangers should not see that. So the server shows a dull page and writes the truth in a log file.",
      "Which means the log is your friend here. Ten minutes of guessing or one minute of reading, up to you.",
      { table: { head: ["Where you are", "Where the log is"], rows: [
        ["cPanel hosting", "Metrics, then Errors. Also a file named `error_log` in the site folder"],
        ["WordPress, any host", "`wp-content/debug.log`, after you switch it on (below)"],
        ["Own server, nginx", "`/var/log/nginx/error.log` and the PHP-FPM log"],
        ["Own server, Apache on Ubuntu", "`/var/log/apache2/error.log`"],
        ["Node, Python, Laravel", "The app's own output, or `storage/logs/laravel.log`"],
      ] } },
    ] },
    { h: "Turn on the WordPress error log", body: [
      "Open `wp-config.php` and put these above the line that says stop editing. It writes errors to a file and keeps them hidden from visitors.",
      { code: "define( 'WP_DEBUG', true );\ndefine( 'WP_DEBUG_LOG', true );\ndefine( 'WP_DEBUG_DISPLAY', false );", label: "wp-config.php" },
      "Load the broken page once, then open `wp-content/debug.log`. The last line saying **Fatal error** has a file path in it. If the path has `/plugins/some-name/`, you found it already.",
      { tip: "Change `true` back to `false` when finished. The log keeps growing, and on many hosts anybody can open it if they guess the address." },
    ] },
    { h: "Four causes, likeliest first", body: [
      { h3: "1. A broken .htaccess file" },
      "One wrong line in this file gives 500 on every page of an Apache or LiteSpeed site. Rename it to `.htaccess_old` and reload. Works now? In WordPress go to Settings, Permalinks, and press Save. It makes a fresh file for you.",
      { h3: "2. A plugin or theme" },
      "Did it start after an update? Rename `wp-content/plugins` to `plugins_off`. All plugins stop at once, no data is lost. If the site loads, rename it back and enable one at a time till it breaks again.",
      { h3: "3. Out of memory, or wrong PHP version" },
      "The log will say `Allowed memory size exhausted`. WordPress asks for only 40 MB by default for a single site, and WooCommerce wants 256 MB or more. Raise it like this:",
      { code: "define( 'WP_MEMORY_LIMIT', '256M' );", label: "wp-config.php" },
      "It can't go above what your host allows for PHP. And if some function is \"undefined\" after a PHP upgrade, go one version back in the hosting panel and update the plugin properly.",
      { h3: "4. File permissions" },
      "WordPress documentation says folders should be `755` or `750`, and files `644` or `640`. Many servers refuse to run a file set to `777`, so the thing people do to \"fix\" it is what breaks it.",
      { warn: "Never set folders to 777. It lets other accounts on a badly separated server write in your site." },
    ] },
    { h: "Not WordPress? Do this", body: [
      { list: [
        "**Laravel:** check that `.env` exists and has an `APP_KEY`, and `storage` is writable.",
        "**Node:** an unhandled error in a route. See your process manager's log, not nginx's.",
        "**WordPress says database, not 500:** go to [error establishing a database connection](/guides/error-establishing-database-connection).",
        "**Any app, just deployed:** an environment variable missing on the server that you have on your laptop. Very common, this one.",
        "**nginx shows 500 itself:** look for a rewrite loop in its log. That is close cousin of [too many redirects](/guides/too-many-redirects).",
      ] },
      { tool: "error-explainer", why: "Paste the line from your log. It tells in plain words what it means and what to check." },
    ] },
    { h: "When it's the host and not you", body: [
      "Nothing changed, log is empty, other sites on the same account are down too? Write to support. Give them the URL, exact time with timezone, and say you already renamed .htaccess and disabled plugins. That skips the first round of replies, which is usually asking you to do exactly that.",
    ] },
  ],
  faq: [
    ["What is the difference between 500 and 502?", "In a 500 the app ran and broke. In a [502](/guides/502-bad-gateway) the front server could not get a proper reply from the app at all."],
    ["Can I lose my data because of a 500 error?", "The error itself deletes nothing. Your posts sit in the database. Careless fixing can though, so take a backup before editing files."],
    ["Why do I see 500 only in wp-admin?", "Usually memory. Admin pages need more than normal pages, or a plugin that only runs in the dashboard is failing."],
  ],
  tools: ["error-explainer", "status-code", "chmod-calculator", "website-down"],
  related: ["502-bad-gateway", "error-establishing-database-connection", "too-many-redirects", "hosting-account-suspended"],
  sources: [
    { label: "MDN: 500 Internal Server Error", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/500" },
    { label: "WordPress: common errors", url: "https://wordpress.org/documentation/article/common-wordpress-errors/" },
    { label: "WordPress: debugging", url: "https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/" },
    { label: "WordPress: file permissions", url: "https://developer.wordpress.org/advanced-administration/server/file-permissions/" },
    { label: "WordPress: wp-config memory settings", url: "https://developer.wordpress.org/advanced-administration/wordpress/wp-config/" },
    { label: "WooCommerce: server requirements", url: "https://woocommerce.com/document/server-requirements/" },
  ],
};
export default guide;
