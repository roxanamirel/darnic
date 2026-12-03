import { initBotId } from "botid/client/core";

// "Take need" is a server action, which posts to the campaign page's own path.
initBotId({ protect: [{ path: "/c/*", method: "POST" }] });
