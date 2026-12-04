import Script from "next/script";

// Microsoft Clarity visit tracking. Live site only, so development visits don't pollute the data.
// Places where visitors type or see their own data carry data-clarity-mask="true".
const PROJECT = "znomb5w1oi";

export default function Clarity() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <Script id="clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "${PROJECT}");`}
    </Script>
  );
}
