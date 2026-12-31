# Jordinios Pizza

A mobile-first React and TypeScript dough calculator. Uses Vite and locally hosted fonts. The chef is an original illustration based on a portrait. Only the illustration is included.

## Run locally

Use Node 22.13+ or Node 24. Run `npm ci`, then `npm run dev`. Open the local URL Vite prints. To test on a phone on a trusted Wi-Fi network, run `npm run dev -- --host` and open the network URL on the phone.

## Check and publish

Run `npm run format`, `npm run check`, `npm test`, and `npm run build`. Commit the regenerated `docs` folder along with source changes. Push main to GitHub, then select Settings → Pages → Deploy from a branch → main → /docs → Save. The built site uses relative asset paths so it also works under a repository subdirectory.

## Recipe assumptions

The original 1,092.6 g mix yields four 270 g portions with 12.6 g left over. Extra dough preserves this ratio. Turning it off scales to the exact portion total. The calculator balances rounding in the flour weight. Diameter assumes the same thickness as a 30 cm pizza made with 270 g of dough. Warm-up time depends on kitchen temperature.

Same day uses 1% instant yeast by flour weight as a starting point for about three hours at room temperature. The original schedule uses 2.6 g per 640 g flour. Both scale yeast proportionally with flour for a fixed schedule. The app keeps total yield constant when switching recipes. See [King Arthur on baker’s percentages](https://www.kingarthurbaking.com/pro/reference/bakers-percentage) and [their same-day pizza method](https://www.kingarthurbaking.com/recipes/pizza-crust-recipe). The same-day formula is an adaptation and has not been kitchen-tested.
