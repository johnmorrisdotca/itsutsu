import { registerJaTextLoader } from "./jaRegistry";
import { loadJaText } from "./jaText.data";

/** Register the server loader. The browser gets its selected dictionary from the layout. */
registerJaTextLoader(loadJaText);
