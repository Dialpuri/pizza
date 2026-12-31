// Public website settings from Umami's tracking code.
const websiteId = "ef86ee75-d459-45c2-870f-059b585a0c4a";
const trackerUrl = "https://cloud.umami.is/script.js";

if (websiteId && location.hostname === "dialpuri.github.io") {
  const tracker = document.createElement("script");
  tracker.src = trackerUrl;
  tracker.async = true;
  tracker.dataset.websiteId = websiteId;
  tracker.dataset.doNotTrack = "true";
  document.head.appendChild(tracker);
}
