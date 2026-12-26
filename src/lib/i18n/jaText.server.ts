import { registerMessageLoader } from "./messageRegistry";
import { loadMessages } from "./messageData";
import { registerJaTextLoader } from "./jaRegistry";
import { loadJaText } from "./jaText.data";

/** Register the server loader. The browser gets its selected dictionary from the layout. */
registerJaTextLoader((locale) => {
  if (locale !== "ja") throw new Error(`Copy is unavailable for ${locale}`);
  return loadJaText();
});
registerMessageLoader(loadMessages);
